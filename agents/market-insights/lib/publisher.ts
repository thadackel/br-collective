import type { Page } from './editorial.ts';
import { ORIGIN, runKey } from './editorial.ts';
const REPO='thadackel/br-collective';
export class GitHub {
 private request:typeof fetch;
 constructor(request:typeof fetch=fetch){this.request=request;}
 async api(path:string,body?:unknown,method=body?'POST':'GET'):Promise<any>{
  const connector=process.env.GITHUB_CONNECTOR;if(!connector)throw new Error('GITHUB_CONNECTOR is not configured');
  const {getToken}=await import('@vercel/connect');
  const token=await getToken(connector,{subject:{type:'app'}});
  const response=await this.request('https://api.github.com/repos/'+REPO+'/'+path,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw new Error('GitHub '+method+' '+path.split('?')[0]+' failed ('+response.status+')');
  return response.status===204?null:response.json();
 }
 async head(){return (await this.api('git/ref/heads/main')).object.sha as string;}
 async pages(ref:string){const f=await this.api('contents/data/pages.json?ref='+encodeURIComponent(ref));return {sha:f.sha,pages:JSON.parse(Buffer.from(f.content.replace(/\s/g,''),'base64').toString('utf8')) as Page[]};}
 async candidate(now:Date){try{return (await this.api('git/ref/heads/editorial/'+runKey(now))).object.sha as string;}catch(error){if(String(error).includes('(404)'))return null;throw error;}}
 async stage(page:Page,base:string,pages:Page[],fileSha:string){const branch='editorial/'+page.automationRun;await this.api('git/refs',{ref:'refs/heads/'+branch,sha:base});const updated=await this.api('contents/data/pages.json',{message:'Publish market insights: '+page.title,branch,sha:fileSha,content:Buffer.from(JSON.stringify([...pages,page],null,2)+'\n').toString('base64')},'PUT');return updated.commit.sha as string;}
 async checks(sha:string){const runs=await this.api('actions/runs?head_sha='+sha+'&event=push&per_page=30');const verification=runs.workflow_runs?.filter((r:any)=>r.path==='.github/workflows/verify.yml');return verification?.length>0&&verification.every((r:any)=>r.status==='completed'&&r.conclusion==='success');}
 async promote(sha:string,base:string){if(await this.head()!==base)throw new Error('Main changed during review; draft preserved for the next run');if(!await this.checks(sha))throw new Error('Website verification has not passed; draft preserved');await this.api('git/refs/heads/main',{sha,force:false},'PATCH');}
}
const delay=(ms:number)=>new Promise(r=>setTimeout(r,ms));
export async function waitForChecks(client:Pick<GitHub,'checks'>,sha:string){for(let i=0;i<24;i++){if(await client.checks(sha))return;await delay(5000);}throw new Error('Website checks did not pass within two minutes; draft remains on editorial branch');}
export async function verifyPublic(page:Page,request:typeof fetch=fetch){for(let i=0;i<24;i++){const [article,blog]=await Promise.all([request(ORIGIN+page.path,{cache:'no-store',signal:AbortSignal.timeout(15000)}),request(ORIGIN+'/blog-posts/',{cache:'no-store',signal:AbortSignal.timeout(15000)})]);if(article.ok&&blog.ok){const html=await article.text();const listing=await blog.text();const image=html.match(/<figure>[\s\S]*?<img[^>]+src="([^"]+)"/)?.[1];if(html.includes(page.title.replace(/&/g,'&amp;'))&&listing.includes(page.path)&&image?.startsWith('/wp-content/')){const photo=await request(ORIGIN+image,{signal:AbortSignal.timeout(15000)});if(photo.ok&&photo.headers.get('content-type')?.startsWith('image/'))return {status:'published',url:ORIGIN+page.path};}}await delay(5000);}throw new Error('Commit saved, but public article/listing/photo verification did not succeed');}
