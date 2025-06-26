import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Chip,
  Button,
  Box,
  Avatar,
  useTheme,
  alpha,
  Fade,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  LocationOn,
  WorkOutline,
  AccessTime,
  Bolt,
  HomeWorkOutlined,
  Star,
  Visibility,
  Share,
  TrendingUp,
} from '@mui/icons-material';
import FavoriteButton from './FavoriteButton';

// Enhanced tech icons mapping with more technologies
const techIcons: { [key: string]: string } = {
  'React': '⚛️',
  'Vue': '💚',
  'Angular': '🅰️',
  'Node.js': '🟢',
  'Python': '🐍',
  'Java': '☕',
  'TypeScript': '🔷',
  'JavaScript': '🟨',
  'AWS': '☁️',
  'Docker': '🐳',
  'Kubernetes': '☸️',
  'MongoDB': '🍃',
  'PostgreSQL': '🐘',
  'MySQL': '🐬',
  'Go': '🐹',
  'Rust': '🦀',
  'Swift': '🦉',
  'Kotlin': '🟣',
  'PHP': '🐘',
  'Ruby': '💎',
  'C#': '🔷',
  'C++': '⚡',
  'Django': '🐍',
  'Flask': '🍶',
  'Laravel': '🔥',
  'Spring': '🍃',
  'Express': '🚀',
  'Next.js': '▲',
  'Nuxt.js': '💚',
  'Redux': '🔄',
  'GraphQL': '📊',
  'REST': '🔗',
  'Git': '📝',
  'Linux': '🐧',
  'Redis': '🔴',
  'Elasticsearch': '🔍',
  'Firebase': '🔥',
  'Terraform': '🏗️',
  'Jenkins': '👷',
  'Webpack': '📦',
};

interface Job {
  _id: string;
  title: string;
  company_name: string;
  location: string;
  experience_level: string;
  technologies: string[];
  created_at: string;
  description?: string;
  salary_range?: { min: number; max: number };
  remote?: boolean;
  external_id?: string;
  company_website?: string;
  apply_url?: string;
}

interface JobCardProps {
  job: Job;
  onDetailsClick: (id: string) => void;
  userTechnologies?: string[];
  className?: string;
}

const JobCard: React.FC<JobCardProps> = ({ 
  job, 
  onDetailsClick,
  userTechnologies = [],
  className
}) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);

  // Calculate real match percentage based on user's technologies
  const matchPercentage = useMemo(() => {
    if (!userTechnologies.length || !job.technologies.length) {
      return null; // Don't show match if no data
    }

    const userTechSet = new Set(userTechnologies.map(tech => tech.toLowerCase()));
    
    const matches = job.technologies.filter(tech => 
      userTechSet.has(tech.toLowerCase())
    ).length;
    
    return Math.round((matches / job.technologies.length) * 100);
  }, [userTechnologies, job.technologies]);

  const getRelativeTime = (date: string) => {
    const now = new Date();
    const posted = new Date(date);
    const diffInMs = now.getTime() - posted.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);
    
    if (diffInHours < 1) return 'Just posted';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)}w ago`;
    return posted.toLocaleDateString();
  };

  const isNewJob = (date: string) => {
    const posted = new Date(date);
    const now = new Date();
    const diffInHours = (now.getTime() - posted.getTime()) / (1000 * 60 * 60);
    return diffInHours < 48; // Consider job "new" for 2 days
  };

  const isHotJob = (date: string) => {
    const posted = new Date(date);
    const now = new Date();
    const diffInHours = (now.getTime() - posted.getTime()) / (1000 * 60 * 60);
    return diffInHours < 12; // "Hot" job posted in last 12 hours
  };

  const formatSalary = (min: number, max: number) => {
    const format = (num: number) => {
      if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
      if (num >= 1000) return `$${Math.floor(num / 1000)}k`;
      return `$${num}`;
    };
    return `${format(min)} - ${format(max)}`;
  };

  const getCompanyInitials = (companyName: string) => {
    return companyName
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleViewDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onDetailsClick(job._id);
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    const shareData = {
      title: `${job.title} at ${job.company_name}`,
      text: `Check out this ${job.experience_level} position: ${job.title} at ${job.company_name} in ${job.location}`,
      url: `${window.location.origin}/jobs/${job._id}`
    };

    try {
      // Use Web Share API if available (mobile devices)
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(shareData.url);
        
        // Simple visual feedback
        const shareButton = e.currentTarget as HTMLElement;
        const shareIcon = shareButton.querySelector('svg');
        if (shareIcon) {
          const originalColor = shareIcon.style.color;
          shareIcon.style.color = theme.palette.success.main;
          
          // Create a temporary tooltip effect
          const tooltip = document.createElement('div');
          tooltip.textContent = '✓ Copied!';
          tooltip.style.cssText = `
            position: absolute;
            top: -30px;
            left: 50%;
            transform: translateX(-50%);
            background: ${theme.palette.success.main};
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 500;
            z-index: 1000;
            pointer-events: none;
          `;
          shareButton.style.position = 'relative';
          shareButton.appendChild(tooltip);
          
          setTimeout(() => {
            if (shareIcon) shareIcon.style.color = originalColor;
            if (tooltip && shareButton.contains(tooltip)) {
              shareButton.removeChild(tooltip);
            }
          }, 2000);
        }
      }
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const getMatchColor = (percentage: number) => {
    if (percentage >= 80) return theme.palette.success.main;
    if (percentage >= 60) return theme.palette.warning.main;
    return theme.palette.info.main;
  };

  return (
    <Box
      className={className}
      sx={{
        opacity: 0,
        transform: 'translateY(20px)',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        animation: 'slideIn 0.5s ease forwards',
        '@keyframes slideIn': {
          to: {
            opacity: 1,
            transform: 'translateY(0)',
          },
        },
        '&:hover': {
          transform: 'translateY(-6px)',
        },
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card
        sx={{
          position: 'relative',
          overflow: 'visible',
          cursor: 'pointer',
          background: `linear-gradient(135deg, 
            ${alpha(theme.palette.background.paper, 0.9)} 0%, 
            ${alpha(theme.palette.background.paper, 0.7)} 100%)`,
          backdropFilter: 'blur(12px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          borderRadius: 3,
          boxShadow: `0 8px 32px ${alpha(theme.palette.common.black, 0.1)}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
            boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.15)}`,
          },
        }}
        onClick={handleViewDetails}
      >
        {/* Job Status Badges */}
        <Box sx={{ position: 'absolute', top: -8, right: 16, display: 'flex', gap: 1 }}>
          {isHotJob(job.created_at) && (
            <Chip
              icon={<TrendingUp sx={{ fontSize: 14 }} />}
              label="HOT"
              size="small"
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.error.main}, ${theme.palette.error.dark})`,
                color: 'white',
                fontWeight: 700,
                fontSize: '0.7rem',
                height: 24,
                boxShadow: `0 4px 12px ${alpha(theme.palette.error.main, 0.4)}`,
              }}
            />
          )}
          {isNewJob(job.created_at) && !isHotJob(job.created_at) && (
            <Chip
              icon={<Bolt sx={{ fontSize: 14 }} />}
              label="NEW"
              size="small"
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.success.main}, ${theme.palette.success.dark})`,
                color: 'white',
                fontWeight: 700,
                fontSize: '0.7rem',
                height: 24,
                boxShadow: `0 4px 12px ${alpha(theme.palette.success.main, 0.4)}`,
              }}
            />
          )}
        </Box>

        <CardContent sx={{ p: 3 }}>
          {/* Header Section */}
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Box display="flex" gap={2} flex={1}>
              <Avatar
                sx={{
                  width: 56,
                  height: 56,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  boxShadow: `0 4px 15px ${alpha(theme.palette.primary.main, 0.3)}`,
                  transition: 'all 0.3s ease',
                  ...(isHovered && {
                    transform: 'scale(1.05)',
                  }),
                }}
              >
                {getCompanyInitials(job.company_name)}
              </Avatar>
              
              <Box flex={1} minWidth={0}>
                <Typography 
                  variant="h6" 
                  fontWeight={700} 
                  gutterBottom
                  sx={{ 
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                  }}
                >
                  {job.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                  {job.company_name}
                </Typography>
              </Box>
            </Box>

            {/* Action Buttons */}
            <Box display="flex" gap={0.5}>
              {matchPercentage !== null && (
                <Fade in={isHovered}>
                  <Tooltip title="Skills match percentage">
                    <Chip
                      icon={<Star sx={{ fontSize: 16 }} />}
                      label={`${matchPercentage}%`}
                      size="small"
                      sx={{
                        background: alpha(getMatchColor(matchPercentage), 0.1),
                        border: `1px solid ${alpha(getMatchColor(matchPercentage), 0.3)}`,
                        color: getMatchColor(matchPercentage),
                        fontWeight: 600,
                      }}
                    />
                  </Tooltip>
                </Fade>
              )}

              <Fade in={isHovered}>
                <Tooltip title="Share job">
                  <IconButton
                    size="small"
                    onClick={handleShare}
                    sx={{
                      color: 'text.secondary',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        color: theme.palette.primary.main,
                        backgroundColor: alpha(theme.palette.primary.main, 0.08),
                      },
                    }}
                  >
                    <Share sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </Fade>
            </Box>
          </Box>

          {/* Location and Meta Info */}
          <Stack direction="row" spacing={2} mb={2} flexWrap="wrap" gap={1}>
            <Box display="flex" alignItems="center" gap={0.5}>
              <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary" noWrap>
                {job.location}
              </Typography>
            </Box>
            
            <Box display="flex" alignItems="center" gap={0.5}>
              <WorkOutline sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary" noWrap>
                {job.experience_level}
              </Typography>
            </Box>

            {(job.remote || job.location.toLowerCase().includes('remote')) && (
              <Chip
                icon={<HomeWorkOutlined sx={{ fontSize: 14 }} />}
                label="Remote"
                size="small"
                sx={{
                  background: alpha(theme.palette.info.main, 0.1),
                  border: `1px solid ${alpha(theme.palette.info.main, 0.3)}`,
                  color: theme.palette.info.main,
                  fontWeight: 500,
                  height: 24,
                }}
              />
            )}
          </Stack>

          {/* Salary Range */}
          {job.salary_range && (
            <Box
              sx={{
                mb: 2,
                p: 1.5,
                borderRadius: 2,
                background: alpha(theme.palette.success.main, 0.08),
                border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Typography variant="body2" fontWeight={600} color="success.main">
                💰 {formatSalary(job.salary_range.min, job.salary_range.max)}
              </Typography>
            </Box>
          )}

          {/* Technologies */}
          <Box mb={3}>
            <Stack direction="row" spacing={0.8} flexWrap="wrap" sx={{ gap: 0.8 }}>
              {job.technologies.slice(0, 6).map((tech, index) => {
                const isUserTech = userTechnologies.some(userTech => 
                  userTech.toLowerCase() === tech.toLowerCase()
                );
                
                return (
                  <Box
                    key={tech}
                    sx={{
                      opacity: 0,
                      transform: 'scale(0.8)',
                      animation: `techChipIn 0.3s ease forwards ${index * 0.05}s`,
                      '@keyframes techChipIn': {
                        to: {
                          opacity: 1,
                          transform: 'scale(1)',
                        },
                      },
                    }}
                  >
                    <Chip
                      icon={
                        <span style={{ fontSize: 14 }}>
                          {techIcons[tech] || '💻'}
                        </span>
                      }
                      label={tech}
                      size="small"
                      sx={{
                        background: isUserTech
                          ? alpha(theme.palette.primary.main, 0.15)
                          : alpha(theme.palette.secondary.main, 0.1),
                        border: isUserTech
                          ? `1px solid ${alpha(theme.palette.primary.main, 0.4)}`
                          : `1px solid ${alpha(theme.palette.secondary.main, 0.3)}`,
                        color: isUserTech ? theme.palette.primary.main : 'text.primary',
                        fontWeight: isUserTech ? 600 : 500,
                        transition: 'all 0.2s ease',
                        height: 26,
                        '&:hover': {
                          background: isUserTech
                            ? alpha(theme.palette.primary.main, 0.2)
                            : alpha(theme.palette.secondary.main, 0.15),
                          transform: 'translateY(-1px)',
                        },
                      }}
                    />
                  </Box>
                );
              })}
              {job.technologies.length > 6 && (
                <Chip
                  label={`+${job.technologies.length - 6}`}
                  size="small"
                  sx={{
                    background: alpha(theme.palette.grey[500], 0.1),
                    fontWeight: 600,
                    height: 26,
                  }}
                />
              )}
            </Stack>
          </Box>

          {/* Action Section */}
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" alignItems="center" gap={0.5}>
              <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                {getRelativeTime(job.created_at)}
              </Typography>
            </Box>

            <Box display="flex" gap={1} alignItems="center">
              <FavoriteButton 
                job={job}
                size="medium"
                showConfetti={true}
              />

              {/* Always visible View Details button */}
              <Button
                variant="contained"
                size="small"
                onClick={handleViewDetails}
                startIcon={<Visibility sx={{ fontSize: 16 }} />}
                sx={{
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                  transition: 'all 0.2s ease',
                  fontWeight: 600,
                  borderRadius: 2,
                  '&:hover': {
                    transform: 'translateY(-1px)',
                    boxShadow: `0 6px 16px ${alpha(theme.palette.primary.main, 0.4)}`,
                    background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                  },
                }}
              >
                View Details
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default JobCard;