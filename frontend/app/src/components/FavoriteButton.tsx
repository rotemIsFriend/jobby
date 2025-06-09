import { IconButton, Tooltip } from "@mui/material";
import { useState } from "react";
import { addFavoriteJob, removeFavoriteJob } from "../services/favoriteService";
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';

interface FavoriteButtonProps {
  jobId: string;
  initiallyFavorited?: boolean;
}

export default function FavoriteButton({ jobId, initiallyFavorited }: FavoriteButtonProps) {
  const [isFavorited, setIsFavorited] = useState(initiallyFavorited);

  const handleToggle = async () => {
    try {
      if (isFavorited) {
        await removeFavoriteJob(jobId);
      } else {
        await addFavoriteJob(jobId);
      }
      setIsFavorited(!isFavorited);
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
    }
  };

  return (
    <Tooltip title={isFavorited ? "Remove from favorites" : "Add to favorites"}>
      <IconButton onClick={handleToggle} color="error">
        {isFavorited ? <FavoriteIcon /> : <FavoriteBorderIcon />}
      </IconButton>
    </Tooltip>
  );
}
