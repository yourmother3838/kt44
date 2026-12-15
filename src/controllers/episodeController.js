
import Episode from "../models/episode.js";
import fileService from "../service/fileService.js";
import fs from "fs";

class EpisodeController {
  async getAll(req, res) {
    try {
      const { duration } = req.query;

      let episodes;

      if (duration) {
        episodes = await Episode.find({ duration });
      } else {
        episodes = await Episode.find();
      }

      res.json(episodes);
    } catch (err) {
      res.status(500).json("Ошибка при получении выпусков: " + err);
    }
  }

  async getOne(req, res) {
    try {
      const { id } = req.params;
      const episode = await Episode.findById(id);

      if (!episode) {
        return res.status(404).json({ message: "Выпуск не найден" });
      }

      res.json(episode);
    } catch (err) {
      res.status(500).json("Ошибка при получении выпуска: " + err);
    }
  }

  async create(req, res) {
    try {
      const { title, description, duration, audioUrl } = req.body;

      let imagesPath = [];

      if (req.files && req.files.images) {
        const files = Array.isArray(req.files.images)
          ? req.files.images
          : [req.files.images];

        for (const file of files) {
          let checkFile = await fileService.saveFile(file);
          imagesPath.push(checkFile);
        }
      }

      const newEpisode = await Episode.create({
        title,
        description,
        images: imagesPath,
        audioUrl,
        duration,
        userId: req.user.id,
      });

      res.status(200).json(newEpisode);
    } catch (err) {
      res.status(500).json("Ошибка при добавлении выпуска: " + err);
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { title, description, duration, audioUrl } = req.body;

      const episode = await Episode.findById(id);

      if (!episode) {
        return res.status(404).json({ message: "Выпуск не найден" });
      }

      if (episode.userId.toString() !== req.user.id) {
        return res.status(403).json({ message: "Нет доступа" });
      }

      episode.title = title || episode.title;
      episode.description = description || episode.description;
      episode.duration = duration || episode.duration;
      episode.audioUrl = audioUrl || episode.audioUrl;

      if (req.files && req.files.images) {
        const files = Array.isArray(req.files.images)
          ? req.files.images
          : [req.files.images];

        let imagesPath = [];

        for (const file of files) {
          let checkFile = await fileService.saveFile(file);
          imagesPath.push(checkFile);
        }

        episode.images = imagesPath;
      }

      await episode.save();

      res.json(episode);
    } catch (err) {
      res.status(500).json("Ошибка при обновлении выпуска: " + err);
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;
      const episode = await Episode.findById(id);

      if (!episode) {
        return res.status(404).json({ message: "Выпуск не найден" });
      }

      if (episode.userId.toString() !== req.user.id) {
        return res.status(403).json({ message: "Нет доступа" });
      }

      for (const image of episode.images) {
        fs.unlinkSync(image);
      }

      await Episode.findByIdAndDelete(id);

      res.json({ message: "Выпуск удалён" });
    } catch (err) {
      res.status(500).json("Ошибка при удалении выпуска: " + err);
    }
  }
}

export default new EpisodeController();
