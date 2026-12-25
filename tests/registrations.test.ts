import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ENIGMA2_EVENTS } from "@/lib/enigma2Data";
import {
  entryFee,
  findParticipantEmailConflict,
  mapParticipantConflictRpcError,
  ownsUpload,
  registrationConflict,
  registrationSchema,
  type ActiveRegistrationSummary,
} from "@/lib/registration";
let db: PGlite;
const student = "00000000-0000-4000-8000-000000000011", organiser = "00000000-0000-4000-8000-000000000012", outsider = "00000000-0000-4000-8000-000000000013";
const receipt = `${student}/receipt/00000000-0000-4000-8000-000000000014.jpg`;
const member = { name: "Asha Patil", email: "asha@example.com", phone: "+919876543211", college: "Test College" };
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema storage;
    create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb not null default '{}');
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema public,auth to anon,authenticated,service_role;`);
  await db.exec(readFileSync(new URL("../supabase/migrations/202610290001_signup.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202610300001_registrations.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202610300002_festival_checkin.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202612040001_update_events_and_fees.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202612130001_enigtron_team_1_to_3.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202612130002_preprod_crm_hardening.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202612210001_enigtron_fee_199.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202612210002_enforce_3_event_limit_and_overlap.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202612250001_bges_squad_details.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202612250002_prompt_play_199_and_event_qr.sql", import.meta.url), "utf8"));
  await db.exec(readFileSync(new URL("../supabase/migrations/202612250003_enforce_participant_email_limits.sql", import.meta.url), "utf8"));
  for (const [id, email] of [[student,"student@example.com"],[organiser,"organiser@example.com"],[outsider,"other@example.com"]]) {
    await db.query("insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())", [id,email]);
  }
  await db.query("update public.profiles set first_name='Ravi',last_name='More',phone='+919876543210',college='Test College',course='BSc CS',id_card_path=$1 where id=$2", [`${student}/id/test.jpg`,student]);
  await db.query("update public.profiles set first_name='Maya',last_name='Nair',phone='+919876543299',college='Other College',course='MSc IT',id_card_path=$1 where id=$2", [`${outsider}/id/test.jpg`,outsider]);
  await db.query("insert into public.organisers(user_id) values($1)", [organiser]);
  await db.exec("update public.payment_settings set payee='Enigma',upi_id='enigma@bank',qr_path='test/qr.jpg',enabled=true");
});
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await db.exec("reset role; delete from public.event_checkins; delete from public.festival_passes; delete from public.registration_audit; delete from public.event_registrations; update public.payment_settings set enabled=true;"); });
const submit = (event="compile-vibes",members: unknown[]=[],reference="100000000001",path=receipt,actor=student,details: unknown = {}) => db.query<{id:string;event_title:string;team_name:string;amount:number;status:string;version:number;ticket_code:string|null;details:Record<string,string>}>("select * from public.submit_event_registration($1,$2,'Test Team',$3::jsonb,$4,$5,$6::jsonb)",[actor,event,JSON.stringify(members),path,reference,JSON.stringify(details)]);
const review = (id:string,version=1,decision="approved",actor=organiser,note="") => db.query<{status:string;ticket_code:string;version:number}>("select * from public.review_event_registration($1,$2,$3,$4,$5)",[actor,id,version,decision,note]);
describe("registration security and payment decisions", () => {
  it("calculates solo/team fees and validates the four event team rules", () => {
    expect(entryFee(1)).toBe(149); expect(entryFee(4)).toBe(149);
    expect(entryFee("blind-dates")).toBe(199); expect(entryFee(2, "blind-dates")).toBe(199);
    expect(entryFee("compile-vibes")).toBe(199); expect(entryFee(2, "compile-vibes")).toBe(199);
    expect(entryFee("decode-hunt")).toBe(149); expect(entryFee("fifa-addicts")).toBe(149);
    for (const ev of ENIGMA2_EVENTS.filter((item) => item.id !== "the-arcade")) {
      expect(ev.fee).toBe(`₹${entryFee(ev.id)}`);
    }
    const base = {eventId:"compile-vibes",teamName:"",members:[],receiptPath:receipt,transactionReference:"123456789012",profileConfirmed:true};
    expect(registrationSchema.safeParse(base).success).toBe(true);
    for (const transactionReference of ["UTR123456", "123-456", "12e3456", "12345", "12345678901", "1234567890123", "1".repeat(51)]) {
      expect(registrationSchema.safeParse({...base, transactionReference}).success).toBe(false);
    }
    expect(registrationSchema.safeParse({...base, transactionReference:"001234567890"}).success).toBe(true);
    expect(registrationSchema.safeParse({...base,eventId:"blind-dates"}).success).toBe(true);
    expect(registrationSchema.safeParse({...base,eventId:"blind-dates",teamName:"Team Alpha",members:[member]}).success).toBe(true);
    expect(registrationSchema.safeParse({...base,eventId:"blind-dates",teamName:"Team Alpha",members:[member, { ...member, email: "b@example.com" }, { ...member, email: "c@example.com" }]}).success).toBe(false);
    expect(registrationSchema.safeParse({...base,eventId:"decode-hunt",teamName:"Code Crew",members:[member]}).success).toBe(true);
    expect(registrationSchema.safeParse({...base,eventId:"fifa-addicts"}).success).toBe(false);
    const validBgesDetails = { iglName: "Ravi More", iglContact: "+919876543210", iglEmail: "student@example.com", iglGameId: "5123456789" };
    expect(registrationSchema.safeParse({...base,eventId:"fifa-addicts",teamName:"Squad X",bgesDetails:validBgesDetails,members:[]}).success).toBe(true);
    expect(registrationSchema.safeParse({...base,eventId:"fifa-addicts",teamName:"Squad X",bgesDetails:validBgesDetails,members:[{ name: "Player Two", email: "p2@example.com" }, { name: "Player Three", email: "p3@example.com" }, { name: "Player Four", email: "p4@example.com" }]}).success).toBe(true);
    expect(registrationSchema.safeParse({...base,eventId:"fifa-addicts",teamName:"Squad X",bgesDetails:validBgesDetails,members:[{ name: "Player Two", email: "" }]}).success).toBe(false);
    expect(registrationSchema.safeParse({...base,eventId:"fifa-addicts",teamName:"",bgesDetails:validBgesDetails,members:[]}).success).toBe(false);
    expect(registrationSchema.safeParse({...base,amount:1,status:"approved"}).success).toBe(false);
    expect(registrationConflict("fifa-addicts", [{ event_id: "compile-vibes", status: "pending" }])?.kind).toBe("overlap");
    expect(registrationConflict("compile-vibes", [{ event_id: "fifa-addicts", status: "approved" }])?.kind).toBe("overlap");
    expect(registrationConflict("fifa-addicts", [{ event_id: "compile-vibes", status: "archived" }])).toBeNull();
    expect(registrationConflict("decode-hunt", [
      { event_id: "blind-dates", status: "approved" },
      { event_id: "compile-vibes", status: "pending" },
      { event_id: "fifa-addicts", status: "approved" },
    ])?.kind).toBe("limit");
    expect(ownsUpload(receipt,student,"receipt")).toBe(true);
    expect(ownsUpload(receipt,outsider,"receipt")).toBe(false);
  });
  it("stores a pending entry and a server-sourced participant snapshot; no pass issued", async () => {
    const {rows} = await submit();
    expect(rows[0]).toMatchObject({event_title:"Prompt & Play",amount:199,status:"pending",ticket_code:null});
    const result=await db.query<{participant:{email:string}}>("select participant from public.event_registrations");
    expect(result.rows[0].participant.email).toBe("student@example.com");
  });
  it("enforces updated team sizes, 199/149 fees, 3-event cap and afternoon overlap guard", async () => {
    await expect(submit("blind-dates",[member, { ...member, email: "b@example.com" }, { ...member, email: "c@example.com" }],"200000000000",receipt.replace("014.jpg","015.jpg"))).rejects.toThrow(/INVALID_TEAM/);
    await expect(submit("blind-dates",[],"123456",receipt.replace("014.jpg","015.jpg"))).rejects.toThrow(/INVALID_REFERENCE/);
    const enigtron=(await submit("blind-dates",[member, { ...member, email: "b@example.com" }],"200000000001",receipt.replace("014.jpg","016.jpg"))).rows[0];
    expect(enigtron).toMatchObject({event_title:"Enigtron",amount:199});
    const lastKey=(await submit("decode-hunt",[member],"200000000002",receipt.replace("014.jpg","017.jpg"))).rows[0];
    expect(lastKey).toMatchObject({event_title:"The Last Key",amount:149});
    await expect(submit("fifa-addicts", [], "200000000099", receipt.replace("014.jpg","017.jpg"), student, {})).rejects.toThrow(/INVALID_BGES_DETAILS/);
    await expect(submit("fifa-addicts", [{ name: "Player 2", email: "" }], "200000000098", receipt.replace("014.jpg","017.jpg"), student, { iglName: "Ravi More", iglContact: "+919876543210", iglEmail: "student@example.com", iglGameId: "5123456789" })).rejects.toThrow(/INVALID_BGES_DETAILS/);
    const bges=(await submit("fifa-addicts",[{ name: "Player 2", email: "p2@example.com" }, { name: "Player 3", email: "p3@example.com" }, { name: "Player 4", email: "p4@example.com" }],"200000000003",receipt.replace("014.jpg","018.jpg"),student,{ iglName: "Ravi More", iglContact: "+919876543210", iglEmail: "igl@example.com", iglGameId: "5123456789" })).rows[0];
    expect(bges).toMatchObject({event_title:"Battleground ENIGMA Series",team_name:"Test Team",amount:149,details:{iglName:"Ravi More",iglContact:"+919876543210",iglEmail:"igl@example.com",iglGameId:"5123456789"}});
    // Prompt & Play overlaps with already-active BGES (4th event + overlapping slot)
    await expect(submit("compile-vibes",[],"200000000004",receipt.replace("014.jpg","019.jpg"))).rejects.toThrow(/EVENT_OVERLAP/);
    // Once BGES is archived, student can switch to Prompt & Play (still within 3 active events)
    await review(bges.id, 1, "approved");
    // Approving BGES issues festival passes to leader, distinct IGL, and Player 2, 3, 4 — and IGL pass checks in cleanly
    const bgesPasses = await db.query<{email:string;token:string}>("select email,token from public.festival_passes order by email");
    expect(bgesPasses.rows.map(p=>p.email)).toEqual(["igl@example.com","p2@example.com","p3@example.com","p4@example.com","student@example.com"]);
    const iglToken = bgesPasses.rows.find(p => p.email === "igl@example.com")!.token;
    const iglCheckin = await db.query<{res:{result:string}}>("select public.check_in_festival_pass($1,$2::uuid) as res",[organiser,iglToken]);
    expect(iglCheckin.rows[0].res.result).toBe("checked_in");
    await db.query("select * from public.manage_event_registration($1,$2,2,'archive','','Switching to Prompt & Play')",[organiser,bges.id]);
    const prompt=(await submit("compile-vibes",[],"200000000004",receipt.replace("014.jpg","019.jpg"))).rows[0];
    expect(prompt).toMatchObject({event_title:"Prompt & Play",amount:199});
    await db.query("select public.save_payment_settings($1,true,'Enigma','enigma@bank','test/qr.jpg',array['compile-vibes','blind-dates','decode-hunt','fifa-addicts'],$2::jsonb)",[organiser,JSON.stringify({"blind-dates":"test/enigtron.jpg","compile-vibes":"test/prompt.jpg"})]);
    const savedSettings = await db.query<{event_qr_paths:Record<string,string>}>("select event_qr_paths from public.payment_settings where id=true");
    expect(savedSettings.rows[0].event_qr_paths).toEqual({"blind-dates":"test/enigtron.jpg","compile-vibes":"test/prompt.jpg"});
  });
  it("blocks incomplete profiles, closed registration and foreign receipts", async () => {
    const emptyProfileUser = "00000000-0000-4000-8000-000000000014";
    await db.query("insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())", [emptyProfileUser,"incomplete@example.com"]);
    await expect(submit("compile-vibes",[],"100000000001",`${emptyProfileUser}/receipt/00000000-0000-4000-8000-000000000014.jpg`,emptyProfileUser)).rejects.toThrow(/PROFILE_INCOMPLETE/);
    await expect(submit("compile-vibes",[],"100000000001",`${outsider}/receipt/test.jpg`)).rejects.toThrow(/INVALID_RECEIPT/);
    await db.exec("update public.payment_settings set enabled=false");
    await expect(submit()).rejects.toThrow(/REGISTRATIONS_CLOSED/);
  });
  it("blocks duplicate event submissions and reused transaction references", async () => {
    await submit(); await expect(submit()).rejects.toThrow(/ALREADY_REGISTERED/);
    await expect(submit("decode-hunt",[],"100000000001",receipt.replace('014.jpg','015.jpg'))).rejects.toThrow(/unique/i);
  });
  it("denies students direct records, role grants, status changes and RPC execution", async () => {
    await db.exec("set role authenticated");
    for (const table of ["event_registrations","organisers","payment_settings","registration_audit"]) await expect(db.query(`select * from public.${table}`)).rejects.toThrow(/permission denied/i);
    await expect(db.query("insert into public.organisers(user_id) values($1)",[student])).rejects.toThrow(/permission denied/i);
    await expect(submit()).rejects.toThrow(/permission denied/i);
    await expect(db.query("update public.profiles set id_card_path='forged' where id=$1",[student])).rejects.toThrow(/permission denied/i);
  });
  it("only an organiser can approve and a second decision conflicts", async () => {
    const row=(await submit()).rows[0];
    await expect(review(row.id,1,"approved",outsider)).rejects.toThrow(/NOT_ORGANISER/);
    const approved=(await review(row.id)).rows[0]; expect(approved.status).toBe("approved"); expect(approved.ticket_code).toMatch(/^ENG27-/);
    await expect(review(row.id)).rejects.toThrow(/REVIEW_CONFLICT/);
  });
  it("requires correction reason and allows resubmission with a new review version", async () => {
    const row=(await submit()).rows[0]; await expect(review(row.id,1,"rejected")).rejects.toThrow(/INVALID_REVIEW/);
    await review(row.id,1,"rejected",organiser,"Receipt is unreadable");
    const next=(await submit()).rows[0]; expect(next.status).toBe("pending"); expect(next.version).toBe(3);
    await expect(review(row.id,1)).rejects.toThrow(/REVIEW_CONFLICT/);
    const {rows}=await db.query("select action from public.registration_audit order by id"); expect(rows).toEqual([{action:"submitted"},{action:"rejected"},{action:"resubmitted"}]);
  });
  it("prevents self-approval even if the student is also an organiser", async () => {
    const row=(await submit()).rows[0]; await db.query("insert into public.organisers(user_id) values($1) on conflict do nothing",[student]);
    await expect(review(row.id,1,"approved",student)).rejects.toThrow(/SELF_REVIEW/);
    await db.query("delete from public.organisers where user_id=$1",[student]);
  });
  it("records organiser cancellation, invalidates the pass and rejects stale changes", async () => {
    const row=(await submit()).rows[0]; await review(row.id);
    await expect(db.query("select * from public.manage_event_registration($1,$2,2,'archive','','Cancelled on request')",[outsider,row.id])).rejects.toThrow(/NOT_ORGANISER/);
    const result=await db.query<{status:string;ticket_code:string|null}>("select * from public.manage_event_registration($1,$2,2,'archive','','Cancelled on request')",[organiser,row.id]);
    expect(result.rows[0]).toMatchObject({status:"archived",ticket_code:null});
    await expect(db.query("select * from public.manage_event_registration($1,$2,2,'archive','','Cancelled on request')",[organiser,row.id])).rejects.toThrow(/REVIEW_CONFLICT/);
    const audit=await db.query<{action:string}>("select action from public.registration_audit order by id");
    expect(audit.rows.map(r=>r.action)).toEqual(["submitted","approved","archive"]);
  });
  it("frees UTR on archived entries and allows student resubmission cleanly", async () => {
    const first = (await submit("compile-vibes", [], "555777888999", receipt)).rows[0];
    await review(first.id, 1, "approved");
    await db.query("select * from public.manage_event_registration($1,$2,2,'archive','','Cancelled by mistake')",[organiser,first.id]);
    const resubmitted = (await submit("compile-vibes", [member], "555777888999", receipt.replace("014.jpg","019.jpg"))).rows[0];
    expect(resubmitted.status).toBe("pending");
    expect(resubmitted.version).toBe(4);
  });
  it("allows organiser to update team and teammates while syncing festival passes", async () => {
    const row = (await submit("compile-vibes", [member], "888999111222", receipt)).rows[0];
    await review(row.id, 1, "approved");
    const newTeammate = { name: "Kiran Joshi", email: "kiran@example.com", phone: "+919900112233", college: "UDCS" };
    const updated = await db.query<{team_name:string;version:number}>("select * from public.update_registration_members($1,$2,2,'ByteForce',$3::jsonb,'Added missing teammate')",[organiser,row.id,JSON.stringify([member, newTeammate])]);
    expect(updated.rows[0]).toMatchObject({team_name:"ByteForce",version:3});
    const passes = await db.query<{email:string}>("select email from public.festival_passes order by email");
    expect(passes.rows.map(p=>p.email)).toEqual(["asha@example.com","kiran@example.com","student@example.com"]);
  });
  it("toggles per-event room check-ins cleanly for authorised organisers", async () => {
    await db.query("select public.toggle_event_room_checkin($1,'compile-vibes','student@example.com',true)",[organiser]);
    let present = await db.query<{email:string}>("select email from public.event_checkins where event_id='compile-vibes'");
    expect(present.rows).toEqual([{email:"student@example.com"}]);
    await db.query("select public.toggle_event_room_checkin($1,'compile-vibes','student@example.com',false)",[organiser]);
    present = await db.query<{email:string}>("select email from public.event_checkins where event_id='compile-vibes'");
    expect(present.rows).toEqual([]);
  });
  it("blocks a second user from bypassing 3-event cap, afternoon overlap, or same-event uniqueness by adding an already-registered email as teammate", async () => {
    const outsiderReceipt = (n: number) => `${outsider}/receipt/00000000-0000-4000-8000-00000000009${n}.jpg`;
    // Student fills all 3 allowed non-overlapping slots: Enigtron, BGES, The Last Key
    await submit("blind-dates", [], "300000000001", receipt.replace("014.jpg", "021.jpg"), student);
    await submit("fifa-addicts", [], "300000000002", receipt.replace("014.jpg", "022.jpg"), student, {
      iglName: "Ravi More",
      iglContact: "+919876543210",
      iglEmail: "student@example.com",
      iglGameId: "5123456789",
    });
    await submit("decode-hunt", [], "300000000003", receipt.replace("014.jpg", "023.jpg"), student);

    const studentAsTeammate = {
      name: "Ravi More",
      email: "STUDENT@example.com",
      phone: "+919876543210",
      college: "Test College",
    };

    // Colleague tries to add student@example.com into Prompt & Play (4th event + overlaps with BGES)
    await expect(
      submit("compile-vibes", [studentAsTeammate], "300000000004", outsiderReceipt(1), outsider)
    ).rejects.toThrow(/TEAMMATE_OVERLAP:student@example\.com/);

    // Colleague tries to add student@example.com into another Enigtron team (same event conflict)
    await expect(
      submit("blind-dates", [studentAsTeammate], "300000000005", outsiderReceipt(2), outsider)
    ).rejects.toThrow(/TEAMMATE_EVENT_CONFLICT:student@example\.com/);

    // Verify helper + error mapper match DB rules cleanly
    const activeRows = (await db.query<ActiveRegistrationSummary>("select id,user_id,event_id,status,participant,members,details from public.event_registrations")).rows;
    const conflict = findParticipantEmailConflict({
      eventId: "compile-vibes",
      emails: ["other@example.com", "student@example.com"],
      registrations: activeRows,
    });
    expect(conflict?.kind).toBe("overlap");
    expect(mapParticipantConflictRpcError("TEAMMATE_EVENT_CONFLICT:student@example.com", "blind-dates")).toContain("Enigtron");
    expect(mapParticipantConflictRpcError("TEAMMATE_MAX_EVENTS:student@example.com", "decode-hunt")).toContain("3 active events");
  });
});
