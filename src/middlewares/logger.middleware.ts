import { pinoHttp } from "pino-http";
import logger from "../utils/logger.ts";

export default pinoHttp({
  logger,
  serializers: {
    req: (req) => ({
      id: req.id,
      method: req.method,
      url: req.url.split("?")[0],
    }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
});
