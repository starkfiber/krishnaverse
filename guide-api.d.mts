export function explain(params:Record<string,unknown>,opts:{authorized:boolean,consent:boolean,key:string,model:string}):Promise<{ref:string,language:string,persona:string,text:string,label:string}>;
