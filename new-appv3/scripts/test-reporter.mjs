export default async function* reporter(events) {
  for await(const event of events){
    if(!['test:pass','test:fail'].includes(event.type))continue;
    const data=event.data;
    yield JSON.stringify({testIdentifier:data.name.match(/^(?:V[23]-\d+|PRESET-[a-z-]+)(?=[:\s])/)?.[0]||data.name.split(':')[0],configurationIdentifier:data.name.match(/V2-\d+|PRESET-[a-z-]+|V3-\d+/)?.[0] || 'generator',description:data.name,expectedOutcome:'Assertions pass',actualOutcome:event.type==='test:pass'?'Assertions passed':data.details?.error?.message || 'Test failed',executionStatus:event.type==='test:pass'?'PASS':'FAIL',dependencyVersions:{node:process.version},failureReason:data.details?.error?.message || null,mockedVersusLive:'Generator filesystem/CLI tests; no external publishing or database runtime',durationMs:data.details?.duration_ms})+'\n';
  }
}
