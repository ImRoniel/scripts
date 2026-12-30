export async function analyze(payload:unknown,operation='analyze') {
  if(!['validate','analyze','trends','model-info'].includes(operation))throw Error('Invalid AI operation');
  try {
    const response=await fetch(`${process.env.AI_URL || 'http://127.0.0.1:@@AI_PORT@@'}/internal/${operation}`,{method:'POST',headers:{'Content-Type':'application/json','X-Internal-Token':process.env.AI_INTERNAL_TOKEN || ''},body:JSON.stringify(payload),signal:AbortSignal.timeout(5000)});
    if(!response.ok)return {status:'REJECTED',httpStatus:response.status};
    return {status:'AVAILABLE',result:await response.json()};
  } catch {return {status:'UNAVAILABLE',error:'AI service unavailable; stored records are unaffected'};}
}
