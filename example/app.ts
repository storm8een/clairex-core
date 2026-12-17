import { Ichika } from "../src";
import { puppetKey } from "./keys/puppet.key.ts";
// import { Purdy } from "./keys/users.ts";

new Ichika(2300).unlock(new puppetKey()).listen();
