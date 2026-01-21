import { GetEvents, Inngest } from "inngest";
import { InngestHandler } from "./handler.type";

/**
 * Tipo de utilidad para crear handlers tipados más fácilmente
 */
export type InngestHandlerFactory<
  TInngestClient extends Inngest.Any
> = <TEventName extends keyof GetEvents<TInngestClient>>(
  handler: InngestHandler<TInngestClient, TEventName>
) => InngestHandler<TInngestClient, TEventName>
