import config from "@payload-config"
import { createLocalReq, getPayload } from "payload"

async function run() {
  const payload = await getPayload({ config })
  const req = await createLocalReq({}, payload)

  await payload.db.deleteMany({ collection: "payload-jobs", where: {} })

  // NOTE: if we queue less than 10 jobs, the error does not occur
  // - the error only occurs when using vercelPostgresAdapter (and VercelPool - forceUseVercelPostgres: true)
  // - tested with neon and supabase databases
  // - with local db (with pg.Pool) the error does not occur
  // - different payloadcms versions gives different errors
  //   - e.g.: "error: deadlock detected" in 3.51.0

  for (let i = 0; i < 11; i++) {
    await payload.jobs.queue({
      input: {},
      task: "checkService",
    })
  }

  // Full error:
  // [23:51:44] ERROR: error checking project services
  //   input: {}
  //   errorRaw: {}
  //   error: "TypeError: Cannot use 'in' operator to search for '_rels' in undefined"
  /*
    [23:51:44] ERROR: Error running task 1. Attempt 0 - max retries reached
    job: {
      "id": 1208,
      "input": {},
      "completedAt": null,
      "totalTried": 0,
      "hasError": false,
      "error": null,
      "log": [
        {
          "id": "68b0cf70c26e5f6ac154d418",
          "completedAt": "2025-08-28T21:51:44.066Z",
          "error": {
            "name": "Error",
            "cancelled": false,
            "message": "TypeError: Cannot use 'in' operator to search for '_rels' in undefined",
            "stack": "Error: TypeError: Cannot use 'in' operator to search for '_rels' in undefined\n    at ...
            // NOTE: in transform function /payload/packages/drizzle/src/transform/read/index.ts:36 (v3.54.0) (the only place in codebase with '_rels' in ...)
          },
          "executedAt": "2025-08-28T21:51:42.965Z",
          "input": {},
          "output": {},
          "state": "failed",
          "taskID": "1",
          "taskSlug": "checkService"
        }
      ],
      "taskSlug": "checkService",
      "queue": "default",
      "waitUntil": null,
      "processing": true,
      "updatedAt": "2025-08-28T21:51:42.863Z",
      "createdAt": "2025-08-28T21:51:42.435Z",
      "taskStatus": {}
    }
    taskSlug: "checkService"
    ...
    */

  await payload.jobs.run({ req, limit: 420 })
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
