import fs from 'node:fs';
import path from 'node:path';
import {home,readJSON} from '../core/util.mjs';

const results=readJSON(path.join(home,'docs/results.json'));
const requirements=[
  ['Preset selection',['PRESET-torquechain'],'CLI generation and preset schema'],
  ['Preset customization',['V3-005'],'Explicit CLI selection override and round-trip'],
  ['Configuration export',['V3-003'],'Exported JSON and import equality'],
  ['Configuration import',['V3-003'],'Validated import'],
  ['Configuration round-trip',['V3-005'],'Normalized technology selections'],
  ['Invalid configuration rejection',['V3-006'],'Unknown keys and conflicting selections'],
  ['Dry-run without filesystem changes',['V3-007'],'Filesystem snapshot and no installation'],
  ['Noninteractive generation',['V3-008','V2-044'],'Successful generation and missing-name rejection'],
  ['Environment doctor',['V3-009'],'Selection-specific diagnostics'],
  ['Express TypeScript build',['TC-A02'],'Real compiler'],
  ['shadcn/ui integration',['RUNTIME-PRESET-modern-react-check','TC-A01'],'Local editable shadcn-compatible component, configuration and production build; not full component catalog'],
  ['React Router',['BROWSER-AUTH-react'],'Real browser navigation'],
  ['Apache ECharts',['BROWSER-01'],'Chromium canvas and responsive layout'],
  ['Session authentication',['V3-014-016','BROWSER-AUTH-react','BROWSER-AUTH-vue'],'Live database and browser flows'],
  ['Role authorization',['V3-014-016'],'Backend enforcement'],
  ['Resource access grant',['V3-014-016'],'Grant, expiry, revocation and read-only registration denial'],
  ['Local private file storage',['TC-A10','TC-A09'],'Authorized upload and unauthorized access denial'],
  ['Supabase storage adapter',['V3-018'],'Actual SDK with isolated HTTP provider fixture; no live cloud account'],
  ['Express and independent FastAPI',['V3-019'],'Both real processes respond simultaneously'],
  ['AI workspace generation',['PRESET-ai-application','RUNTIME-PRESET-ai-application-check'],'Generation and installed component checks'],
  ['ML training demonstration',['AI-TRAIN'],'Reproducible synthetic data only'],
  ['Inference API',['TC-A15'],'Real independent service requests'],
  ['Statistical baseline',['TC-A03'],'MAD unit checks in installed Python environment'],
  ['Dataset validation',['TC-A15'],'Synthetic schema validation and rejection tests'],
  ['Hardhat compilation',['TC-A04'],'Local pinned compiler'],
  ['Local contract deployment',['TC-A05'],'Actual local network; no public network'],
  ['Fingerprint registration',['TC-A12'],'Receipt and retry-safe repeat'],
  ['Unchanged document verification',['TC-A13'],'Actual local chain'],
  ['Altered document detection',['TC-A14'],'Actual local chain'],
  ['Duplicate identifier rejection',['CHAIN-01'],'Contract transaction rejection'],
  ['Unauthorized registrar rejection',['CHAIN-01'],'Contract transaction rejection'],
  ['Blockchain unavailable handling',['TC-A17'],'Stopped actual service'],
  ['AI unavailable handling',['TC-A18'],'Stopped actual service'],
  ['Multi-service Docker configuration',['TC-A20'],'Docker Compose config command'],
  ['Container communication',['DOCKER-04'],'Actual generated images and service DNS'],
  ['Multi-service CI validation',['V3-036'],'Local workflow structure and database wiring; not hosted execution'],
  ['Documentation generation',['V3-037'],'Reference scripts agree with README; not complete capstone documentation'],
  ['Conditional commands',['V2-001','V2-012','V2-013'],'Every generation case asserts selected and disabled service commands'],
  ['Port collision handling',['V3-039'],'Duplicate active ports rejected'],
  ['TorqueChain preset',['TC-A01','TC-A06','TC-A10','TC-A12','TC-A15'],'Technical foundation only; domain modules remain separate capstone work'],
  ['Second clean workspace',['V3-041'],'Independent setup/venv and component checks'],
  ['Standalone distribution',['V3-042','DIST-01'],'Sourced/direct generation and reproducible embedded resources'],
  ['GitHub templates',['PRESET-torquechain'],'Generated artifacts; no remote publishing'],
  ['Project-management integrity',['V3-044'],'60 original issues, 285 points, dependency order and cycles'],
  ['Existing destination rejection',['V2-042'],'Directory and dangling symlink rejection'],
  ['Interrupted installation',['V3-046'],'Isolated command double sends interrupt; source preserved'],
  ['Secret exclusion',['V3-047','TC-A21'],'Ignore rules and example values; no real credentials committed'],
  ['Incompatible frameworks',['V3-006','V3-051'],'React/Vue compatibility validation'],
  ['Disabled service command exclusion',['V2-001','V2-012','V2-013'],'Conditional script assertions across generated cases'],
  ['Full application shutdown',['V3-050'],'Real four-service process-group startup and SIGINT cleanup']
];
function record(id,description,identifiers,scope){
  const evidence=identifiers.map(identifier=>results.records.find(value=>value.testIdentifier===identifier));
  const statuses=evidence.map(value=>value?.executionStatus||'NOT RUN');
  const executionStatus=['FAIL','BLOCKED','NOT RUN','SKIPPED WITH REASON'].find(status=>statuses.includes(status))||'PASS';
  return {testIdentifier:id,configurationIdentifier:'requirement-traceability',description,expectedOutcome:'Linked checks pass within the stated scope',actualOutcome:evidence.map((value,index)=>identifiers[index]+': '+(value?.executionStatus||'NOT RUN')).join('; '),executionStatus,dependencyVersions:results.versions,failureReason:executionStatus==='PASS'?null:'Inspect linked execution records; coverage is not inferred from file existence',mockedVersusLive:scope,evidence:identifiers};
}
const records=requirements.map(([description,evidence,scope],index)=>record('V3-'+String(index+1).padStart(3,'0'),description,evidence,scope));
for(let number=1;number<=52;number++){
  const id='V2-'+String(number).padStart(3,'0');const found=results.records.find(value=>value.testIdentifier===id);
  const evidence=[id];if(number<=41)evidence.push('RUNTIME-'+id+'-setup','RUNTIME-'+id+'-check');
  records.push(record(id,found?.description||id,evidence,number<=41?'Generation plus installed component checks; publishing behavior uses separate isolated command doubles':'Generator safety/compatibility assertions; see original record for doubles'));
}
fs.writeFileSync(path.join(home,'docs/results/requirements-coverage.json'),JSON.stringify(records,null,2)+'\n');
fs.writeFileSync(path.join(home,'docs/REQUIREMENTS-COVERAGE.md'),'# Required test traceability\n\nThese are links to existing execution records, not additional tests or blanket feature-completion claims. PASS means the stated scoped checks passed. Runtime setup/check failures remain visible even if generation passed. See KNOWN-LIMITATIONS.md for unfinished production and UX requirements.\n\n| Requirement | Status | Description | Evidence | Scope |\n|---|---|---|---|---|\n'+records.map(value=>`| ${value.testIdentifier} | ${value.executionStatus} | ${value.description} | ${value.evidence.join(', ')} | ${value.mockedVersusLive} |`).join('\n')+'\n');
console.log('Wrote required V2/V3 test traceability without duplicating execution counts.');
