export type LandingLanguage = 'ja' | 'en';
export interface LandingPage { id: string; source: string; path: string; content?: string; }
export const SOURCE_FILE: string;
export const SITE_URL: string;
export const PAGES: LandingPage[];
export const LANGUAGES: Record<LandingLanguage, {dir:string;locale:string;alternateLocale:string}>;
export function outputFile(page:LandingPage,language:LandingLanguage):string;
export function pageUrl(page:LandingPage,language:LandingLanguage):string;
export function languageButtonHref(page:LandingPage,from:LandingLanguage,to:LandingLanguage):string;
export function rewriteRelativeUrl(url:string,page:LandingPage,language:LandingLanguage):string;
export function generatedNotice(source:string):string;
export function placeholder(page:LandingPage):any;
export function validateContent(page:any):void;
export function validateStructure(html:string,file?:string):void;
export function validateOutputs(outputs:Record<string,string>,root:string):void;
export function buildLandingPages(options?:{root?:string;version?:string;pages?:Record<string,any>;sources?:Record<string,string>;validate?:boolean}):{outputs:Record<string,string>;version:string;missing:Record<LandingLanguage,string[]>;pageTranslations:Record<string,Record<LandingLanguage,Record<string,string>>>};
