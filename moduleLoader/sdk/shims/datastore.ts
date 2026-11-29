const D = (): any => Vencord.Api.DataStore;
export const get = <T = any>(key: string): Promise<T | undefined> => D().get(key);
export const set = (key: string, value: any): Promise<void> => D().set(key, value);
export const del = (key: string): Promise<void> => D().del(key);
export const keys = (): Promise<string[]> => D().keys();
