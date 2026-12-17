import { Ichika } from "ichika";
import { puppetKey } from "./keys/puppet.key.ts";

new Ichika(3000).unlock(new puppetKey()).listen();
