// Run against a temporary CommonJS compilation of src/lib/shop-audit.ts.
const assert = require("node:assert/strict");
const {submitShopAudit} = require(process.argv[2]);
const url = "https://example.invalid/api/shop-audit";
const input = {company:"Example Glass",city:"Example City, CO",email:"test@example.invalid",id:crypto.randomUUID()};
const calls = [];
let mode = "ok";
let requestId;
global.fetch = async (target, options) => {
  const data = JSON.parse(options.body);
  calls.push(target);
  if (target === "https://glass.invalid") {
    requestId ??= data.eventId;
    assert.equal(data.eventId,requestId);
    assert.equal(data.city,input.city);
    if (mode==="glass") return new Response(null,{status:503});
    return Response.json(mode==="duplicate"?{ok:true,duplicate:true}:{ok:true,id:"synthetic"});
  }
  assert.equal(target,process.env.MAKE_AUDIT_URL);
  assert.equal(options.headers["x-make-apikey"],"dummy");
  assert.deepEqual(data,{company:input.company,city:input.city,email:input.email,audit:"gbp",requestId});
  if (mode==="generic") return new Response("Accepted");
  if (mode==="timeout") throw new Error("offline");
  return Response.json({accepted:true,requestId:mode==="wrong"?"other":data.requestId});
};
async function check(status,count,change={},origin="https://example.invalid"){
  calls.length=0;
  const res=await submitShopAudit(new Request(url,{method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify({...input,...change})}));
  assert.equal(res.status,status);
  if(status===202) assert.deepEqual(await res.json(),{recorded:true,accepted:false});
  assert.equal(calls.length,count);
  if(count) assert.equal(calls[0],"https://glass.invalid");
}
(async()=>{
  Object.assign(process.env,{SHOP_AUDIT_ENABLED:"false",MAKE_AUDIT_URL:"https://hook.us1.make.com/dummy",MAKE_AUDIT_KEY:"dummy",AGENCY_LEAD_SECRET:"dummy",AGENCY_LEAD_URL:"https://glass.invalid"});
  await check(404,0);
  process.env.SHOP_AUDIT_ENABLED="true";
  await check(403,0,{},"https://other.invalid");
  await check(422,0,{email:"bad"});
  await check(422,0,{trap:"bot"});
  mode="glass"; await check(503,1);
  for(mode of ["generic","timeout","wrong"]) await check(202,2);
  mode="ok"; await check(200,2);
  mode="duplicate"; await check(202,1,{company:" EXAMPLE  GLASS ",id:crypto.randomUUID()});
  console.log("10 synthetic checks passed");
})();
