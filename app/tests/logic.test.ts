import {describe,it,expect} from "vitest";
import * as logic from "../src/logic.js";
describe("117 Night Shift",()=>{
 it("rejects actions from another player",()=>{const s=logic.setup(["driver"]);expect(logic.validateAction(s,"other",{type:"start",mode:"shift",mission:0}).ok).toBe(false)});
 it("is deterministic",()=>{expect(logic.setup(["driver"])).toEqual(logic.setup(["driver"]))});
 it("starts without changing the previous state",()=>{const s=logic.setup(["driver"]);const before=JSON.stringify(s);const started=logic.applyAction(s,"driver",{type:"start",mode:"shift",mission:0});expect(JSON.stringify(s)).toBe(before);expect(started).not.toEqual(s)});
 it("rejects non-finite control input",()=>{const s=logic.applyAction(logic.setup(["driver"]),"driver",{type:"start",mode:"shift",mission:0});expect(logic.validateAction(s,"driver",{type:"tick",dt:16,steer:NaN,throttle:1,brake:false,heading:null}).ok).toBe(false)});
});

