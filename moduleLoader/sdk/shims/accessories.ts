const A = (): any => Vencord.Api.MessageAccessories;
export const addMessageAccessory = (...a: any[]) => A().addMessageAccessory(...a);
export const removeMessageAccessory = (...a: any[]) => A().removeMessageAccessory(...a);
