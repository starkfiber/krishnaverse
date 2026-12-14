export function valid(p:Record<string,unknown>):boolean;
export function chat(p:Record<string,unknown>,opts:{authorized:boolean,consent:boolean,key:string,model:string}):Promise<{ref:string,language:string,text?:string,outside?:boolean}>;
