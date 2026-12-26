import { expect, it } from "vitest";
import { claimPrimary, type HeaderAction } from "./HeaderActions";

const action = (label: string): HeaderAction => ({ label, onSelect: () => {} });
const save = action("Save");
const history = action("History");
const theirs = action("Theirs");
const other = action("Other");
const menu = [action("Delete")];

it("claimPrimary: the shell's primary wins, its extras lead, then the consumer's primary and secondaries", () => {
  expect(claimPrimary({ primary: theirs, secondary: [other], menu }, save, [history])).toEqual({
    primary: save,
    secondary: [history, theirs, other],
    menu,
  });
});

it("claimPrimary: without a primary of its own the shell leaves the consumer's in place", () => {
  expect(claimPrimary({ primary: theirs, secondary: [other] }, undefined, [history])).toEqual({
    primary: theirs,
    secondary: [history, other],
  });
  expect(claimPrimary(undefined, undefined)).toBeUndefined();
});
