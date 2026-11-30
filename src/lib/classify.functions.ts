import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { aiClassifyText } from "./classify.server";

export const aiClassify = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ text: z.string().min(1).max(4000), now: z.string().max(40) }).parse(d),
  )
  .handler(async ({ data }) => aiClassifyText(data.text, data.now));
