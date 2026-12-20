import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../chatgpt-auth";
import { portal } from "../../lib/portal";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const account = await getChatGPTUser();
  return portal(req, env, account?.userId);
}
