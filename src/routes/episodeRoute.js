
import { Router } from "express";
import episodeController from "../controllers/episodeController.js";
import auth from "../middleware/auth.js";

const router = Router();

router.get("/episodes", episodeController.getAll);
router.get("/episodes/:id", episodeController.getOne);
router.post("/episodes", auth.authUser, episodeController.create);
router.patch("/episodes/:id", auth.authUser, episodeController.update);
router.delete("/episodes/:id", auth.authUser, episodeController.delete);

export default router;

