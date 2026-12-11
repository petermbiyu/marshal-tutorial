import "server-only";
import arcjet from "@arcjet/next";
import {
  detectBot,
  fixedWindow,
  protectSignup,
  sensitiveInfo,
  shield,
  slidingWindow,
} from "@arcjet/next";
import { env } from "./env";

export {
  detectBot,
  fixedWindow,
  protectSignup,
  sensitiveInfo,
  shield,
  slidingWindow,
};
export default arcjet({
  key: env.ARCJET_KEY,
  characteristics: ["fingerprint"],
  //   defined base rules, can also be empty
  rules: [shield({ mode: "LIVE" })],
});
