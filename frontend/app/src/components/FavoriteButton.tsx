import React, { useState } from 'react';
import { IconButton, Tooltip, CircularProgress, Box, useTheme, alpha } from '@mui/material';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { useFavorites } from '../context/FavoritesContext';

interface FavoriteButtonProps {
  job: {
    _id: string;
    title: string;
    company_name: string;
    location: string;
    experience_level: string;
    technologies: string[];
    created_at: string;
    description?: string;
  };
  size?: 'small' | 'medium' | 'large';
  showConfetti?: boolean;
  onToggle?: () => void;
}

export default function FavoriteButton({ 
  job, 
  size = 'medium',
  showConfetti = true,
  onToggle 
}: FavoriteButtonProps) {
  const theme = useTheme();
  const { isFavorite, toggleFavorite, refreshFavorites } = useFavorites();
  const [isLoading, setIsLoading] = useState(false);
  const [animate, setAnimate] = useState(false);
  
  const isFav = isFavorite(job._id);

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setAnimate(true);

    try {
      // Enhanced confetti effect
      if (!isFav && showConfetti) {
        const confetti = (await import('canvas-confetti')).default;
        confetti({
          particleCount: 25,
          spread: 60,
          origin: { y: 0.7 },
          colors: [theme.palette.primary.main, theme.palette.secondary.main, '#ff6b6b'],
          shapes: ['circle', 'square'],
          gravity: 0.8,
        });
      }

      const success = await toggleFavorite(job);

      if (success) {
        refreshFavorites();
        onToggle?.();
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setIsLoading(false);
      setTimeout(() => setAnimate(false), 600);
    }
  };

  const iconSizes = {
    small: 18,
    medium: 24,
    large: 28,
  };

  const buttonSizes = {
    small: 36,
    medium: 44,
    large: 52,
  };

  return (
    <Tooltip title={isFav ? "Remove from saved jobs" : "Save this job"} arrow>
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <IconButton
          onClick={handleToggle}
          disabled={isLoading}
          sx={{
            width: buttonSizes[size],
            height: buttonSizes[size],
            background: isFav 
              ? alpha(theme.palette.error.main, 0.1)
              : alpha(theme.palette.background.paper, 0.8),
            backdropFilter: 'blur(8px)',
            border: `1px solid ${alpha(isFav ? theme.palette.error.main : theme.palette.divider, 0.2)}`,
            color: isFav ? theme.palette.error.main : theme.palette.text.secondary,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              background: alpha(theme.palette.error.main, 0.15),
              transform: 'scale(1.1)',
              borderColor: alpha(theme.palette.error.main, 0.4),
              boxShadow: `0 4px 12px ${alpha(theme.palette.error.main, 0.25)}`,
            },
            '&:active': {
              transform: 'scale(0.95)',
            },
            '&:disabled': {
              background: alpha(theme.palette.action.disabled, 0.05),
              transform: 'none',
            },
          }}
        >
          <Box
            sx={{
              transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: animate ? 'scale(1.2) rotate(-10deg)' : 'scale(1) rotate(0deg)',
            }}
          >
            {isFav ? (
              <Favorite sx={{ fontSize: iconSizes[size] }} />
            ) : (
              <FavoriteBorder sx={{ fontSize: iconSizes[size] }} />
            )}
          </Box>
        </IconButton>

        {/* Loading overlay */}
        {isLoading && (
          <CircularProgress
            size={buttonSizes[size] - 12}
            thickness={3}
            sx={{
              position: 'absolute',
              top: 6,
              left: 6,
              color: theme.palette.error.main,
            }}
          />
        )}

        {/* Enhanced pulse animation */}
        {animate && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: buttonSizes[size],
              height: buttonSizes[size],
              borderRadius: '50%',
              border: `2px solid ${theme.palette.error.main}`,
              animation: 'favoriteRipple 0.6s ease-out',
              pointerEvents: 'none',
              '@keyframes favoriteRipple': {
                '0%': {
                  transform: 'translate(-50%, -50%) scale(0.8)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'translate(-50%, -50%) scale(1.6)',
                  opacity: 0,
                },
              },
            }}
          />
        )}

        {/* Success indicator for favorited items */}
        {isFav && !isLoading && (
          <Box
            sx={{
              position: 'absolute',
              top: -2,
              right: -2,
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: theme.palette.success.main,
              border: `2px solid ${theme.palette.background.paper}`,
              opacity: 0.9,
            }}
          />
        )}
      </Box>
    </Tooltip>
  );
}