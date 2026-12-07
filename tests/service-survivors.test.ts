import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import ServiceSurvivors from "../packages/core/src/ServiceSurvivors";
import { SAMPLE_MUTATION, setGalaxyGraphMutation } from "../packages/core/src/mutation-data";
import type { MutationData } from "../packages/core/src/types";

const render = () => renderToStaticMarkup(createElement(ServiceSurvivors, { svc: "identity" }));

function withIdentity(identity: MutationData["services"]["identity"] | undefined): MutationData {
  const services = { ...SAMPLE_MUTATION.services } as Record<string, unknown>;
  if (identity) services.identity = identity;
  else delete services.identity;
  return { ...SAMPLE_MUTATION, services: services as MutationData["services"], endpoints: {} };
}

describe("ServiceSurvivors", () => {
  afterEach(() => setGalaxyGraphMutation(SAMPLE_MUTATION));

  it("says every mutation was caught only when the service was scored and nothing survived", () => {
    expect(render()).toContain("Every mutation in this service was caught");
  });

  it("does not claim a clean service when the report has no data for it", () => {
    setGalaxyGraphMutation(withIdentity(undefined));
    expect(render()).not.toContain("Every mutation");
    expect(render()).toContain("No mutation data for this service");
  });

  it("does not claim a clean service when nothing was scored", () => {
    setGalaxyGraphMutation(withIdentity({ killed: 0, survived: 0, total: 0, score: 0 }));
    expect(render()).not.toContain("Every mutation");
    expect(render()).toContain("No mutation data for this service");
  });

  it("does not claim a clean service when mutations survived but the report lists none", () => {
    setGalaxyGraphMutation(withIdentity({ killed: 8, survived: 2, total: 10, score: 80 }));
    expect(render()).not.toContain("Every mutation");
    expect(render()).toContain("2 mutations were missed");
  });
});
