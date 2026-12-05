
import ApiRateLimit from "@/models/api-rate-limit";

interface RateLimitOptions {
  key: string;
  limit: number;
  windowMs: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export async function checkRateLimit({
  key,
  limit,
  windowMs,
}: RateLimitOptions): Promise<RateLimitResult> {
  const now = new Date();
  const newExpiry = new Date(now.getTime() + windowMs);

  const record = await ApiRateLimit.findOneAndUpdate(
    { key },
    [
      {
        $set: {
          key: { $ifNull: ["$key", key] },

          count: {
            $cond: [
              {
                $lte: [
                  { $ifNull: ["$expiresAt", new Date(0)] },
                  now,
                ],
              },
              1,
              { $add: [{ $ifNull: ["$count", 0] }, 1] },
            ],
          },

          windowStartedAt: {
            $cond: [
              {
                $lte: [
                  { $ifNull: ["$expiresAt", new Date(0)] },
                  now,
                ],
              },
              now,
              "$windowStartedAt",
            ],
          },

          expiresAt: {
            $cond: [
              {
                $lte: [
                  { $ifNull: ["$expiresAt", new Date(0)] },
                  now,
                ],
              },
              newExpiry,
              "$expiresAt",
            ],
          },
        },
      },
    ],
    {
  upsert: true,
  new: true,
  setDefaultsOnInsert: false,
  updatePipeline: true,

    }
  );

  if (!record) {
    throw new Error("Unable to check rate limit");
  }

  const allowed = record.count <= limit;

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil(
      (record.expiresAt.getTime() - now.getTime()) / 1000
    )
  );

  return {
    allowed,
    remaining: Math.max(0, limit - record.count),
    retryAfterSeconds,
  };
}
