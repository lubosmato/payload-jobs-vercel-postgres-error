import { checkProject } from "@/lib/serviceCheck"
import { TaskHandler } from "payload"

export const checkService: TaskHandler<"checkService"> = async ({ input, req }) => {
  const { payload } = req

  const transactionID = await payload.db.beginTransaction()
  if (transactionID === null) {
    req.payload.logger.error({ input }, "could not start transaction")
    return {
      errorMessage: "could not start transaction",
      state: "failed",
    }
  }

  console.log("db sessions", Object.values(payload.db.sessions ?? {}).length)

  try {
    await checkProject({ payload, transactionID })

    await payload.db.commitTransaction(transactionID)

    return {
      output: null,
      state: "succeeded",
    }
  } catch (error) {
    req.payload.logger.error(
      { error: String(error), input, errorRaw: error },
      "error checking project services",
    )

    console.log("rollback id", transactionID)
    await payload.db.rollbackTransaction(transactionID)
    return {
      errorMessage: String(error),
      state: "failed",
    }
  }
}
