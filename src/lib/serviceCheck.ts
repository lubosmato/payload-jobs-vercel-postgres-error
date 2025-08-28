import { Payload, RequiredDataFromCollectionSlug } from "payload"

export async function checkProject({
  payload,
  transactionID,
}: {
  payload: Payload
  transactionID?: string | number | Promise<string | number>
}) {
  const deployments = Array.from({ length: 5 }).map((_, i) => ({
    url: `https://example.com/service-${i + 1}`,
  }))

  const results = await Promise.all(
    deployments.map(async (deployment) => {
      // simulate work (probably not needed)
      await Promise.all([
        new Promise(resolve => setTimeout(resolve, 1_000)),
        new Promise(resolve => setTimeout(resolve, 1_000)),
      ])

      return { deployment }
    }),
  )

  for (const { deployment } of results) {
    const data: RequiredDataFromCollectionSlug<"service-checks"> = {
      url: deployment.url,
      availability: "up",
      responseTime: 123,
      responseStatus: 200,
      responseError: null,
      certificateError: null,
    }

    await payload.create({
      req: { transactionID },
      disableTransaction: true,
      collection: "service-checks",
      data,
      select: {},
    })
  }
}

