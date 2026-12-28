import { useNavigate } from 'react-router-dom';
import { memo } from 'react';
import AirdropLogo from './AirdropLogo';
import { FaGlobe, FaDiscord, FaTelegram, FaGithub, FaInstagram } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

const AirdropCard = ({ airdrop }) => {
  const navigate = useNavigate();

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Not announced';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Get status class for styling
  const getStatusClass = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-600 text-white font-bold';
      case 'upcoming':
        return 'bg-blue-600 text-white font-bold';
      case 'ended':
        return 'bg-gray-600 text-white font-bold';
      default:
        return 'bg-gray-600 text-white font-bold';
    }
  };

  // Get card color based on airdrop settings
  const getCardColor = () => {
    // If custom color is provided, use it
    if (airdrop.cardColor && airdrop.cardColor.trim() !== '') {
      return airdrop.cardColor;
    }

    // Otherwise, use predefined color
    if (airdrop.predefinedColor && airdrop.predefinedColor !== 'default') {
      const colorMap = {
        blue: '#3b82f6',
        green: '#10b981',
        red: '#ef4444',
        purple: '#8b5cf6',
        yellow: '#f59e0b',
        pink: '#ec4899',
        indigo: '#6366f1',
        gray: '#6b7280'
      };
      return colorMap[airdrop.predefinedColor] || null;
    }

    // Default: return null to use default styling
    return null;
  };

  const cardColor = getCardColor();
  const cardStyle = cardColor ? {
    backgroundColor: cardColor,
    borderColor: 'rgba(0,0,0,0.1)',
    color: '#ffffff' // White text for visibility
  } : {};

  const handleCardClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.button === 1) {
      window.open(`/airdrops/${airdrop._id}`, '_blank');
      return;
    }
    navigate(`/airdrops/${airdrop._id}`);
  };

  const handleCardKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      navigate(`/airdrops/${airdrop._id}`);
    }
  };

  return (
    <div className="group h-full w-full will-change-transform" role="article" aria-labelledby={`airdrop-title-${airdrop._id}`}>
      <div
        className="macos-card relative block overflow-hidden cursor-pointer h-full w-full z-10 flex flex-col backdrop-blur-md transform-gpu"
        style={{...cardStyle, height: '100%', minHeight: '100%', contain: 'content'}}
        role="link"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={handleCardKeyDown}
        aria-describedby={`airdrop-desc-${airdrop._id}`}
      >
        {airdrop.status === 'claim' && (
          <div className="absolute top-0 right-0 z-10 bg-[var(--macos-danger)] text-white text-xs font-bold px-3 py-1 rounded-bl-lg shadow-md">
            CLAIM NOW
          </div>
        )}
      <div className="p-2 sm:p-3 flex flex-col flex-grow justify-between text-left overflow-hidden">
        <div className="flex justify-between items-start mb-1">
          {/* Logo with track button overlay */}
          <div className="mr-2 sm:mr-3">
            <AirdropLogo airdrop={airdrop} size="medium" />
          </div>

          <div className="flex-1 min-w-0"> {/* min-width: 0 prevents flex child from overflowing */}
            <div className="flex flex-wrap justify-between items-start gap-1">
              <h3 id={`airdrop-title-${airdrop._id}`} className="text-base sm:text-lg md:text-xl font-bold text-[var(--macos-text)] truncate w-full sm:w-auto">{airdrop.title}</h3>
              {airdrop.status !== 'claim' && (
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusClass(
                    airdrop.status
                  )}`}
                >
                  {airdrop.status.charAt(0).toUpperCase() + airdrop.status.slice(1)}
                </span>
              )}
            </div>
          </div>
        </div>
        <p className="mb-1 text-xs sm:text-sm truncate font-medium">Token: {airdrop.token}</p>
        <p id={`airdrop-desc-${airdrop._id}`} className="mb-2 line-clamp-2 sm:line-clamp-2 text-xs sm:text-sm break-words overflow-hidden" style={{ textWrap: 'pretty' }}>{airdrop.description}</p>
        <div className="flex justify-between items-center mt-auto flex-wrap gap-2">
          <div className="flex flex-col items-start">
            <p className="text-xs sm:text-sm">
              Start: {formatDate(airdrop.startDate)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Social Media Links */}
            {airdrop.socialLinks && typeof airdrop.socialLinks === 'object' && Object.values(airdrop.socialLinks).some(link => link && link.trim() !== '') && (
              <div className="flex gap-1">
                {airdrop.socialLinks.website && typeof airdrop.socialLinks.website === 'string' && airdrop.socialLinks.website.trim() !== '' && (
                  <a
                    href={airdrop.socialLinks.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-full hover:bg-[var(--macos-hover)] text-gray-600 dark:text-gray-300 hover:text-blue-500 dark:hover:text-blue-400 transition-colors flex items-center justify-center min-w-[28px] min-h-[28px]"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Website"
                  >
                    <FaGlobe className="text-xs sm:text-sm" />
                  </a>
                )}
                {airdrop.socialLinks.discord && typeof airdrop.socialLinks.discord === 'string' && airdrop.socialLinks.discord.trim() !== '' && (
                  <a
                    href={airdrop.socialLinks.discord}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-full hover:bg-[var(--macos-hover)] text-gray-600 dark:text-gray-300 hover:text-[#5865F2] dark:hover:text-[#7289DA] transition-colors flex items-center justify-center min-w-[28px] min-h-[28px]"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Discord"
                  >
                    <FaDiscord className="text-xs sm:text-sm" />
                  </a>
                )}
                {airdrop.socialLinks.twitter && typeof airdrop.socialLinks.twitter === 'string' && airdrop.socialLinks.twitter.trim() !== '' && (
                  <a
                    href={airdrop.socialLinks.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-full hover:bg-[var(--macos-hover)] text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors flex items-center justify-center min-w-[28px] min-h-[28px]"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="X (Twitter)"
                  >
                    <FaXTwitter className="text-xs sm:text-sm" />
                  </a>
                )}
                {airdrop.socialLinks.telegram && typeof airdrop.socialLinks.telegram === 'string' && airdrop.socialLinks.telegram.trim() !== '' && (
                  <a
                    href={airdrop.socialLinks.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-full hover:bg-[var(--macos-hover)] text-gray-600 dark:text-gray-300 hover:text-[#0088cc] dark:hover:text-[#29a9eb] transition-colors flex items-center justify-center min-w-[28px] min-h-[28px]"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Telegram"
                  >
                    <FaTelegram className="text-xs sm:text-sm" />
                  </a>
                )}
                {airdrop.socialLinks.github && typeof airdrop.socialLinks.github === 'string' && airdrop.socialLinks.github.trim() !== '' && (
                  <a
                    href={airdrop.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-full hover:bg-[var(--macos-hover)] text-gray-600 dark:text-gray-300 hover:text-[#333] dark:hover:text-white transition-colors flex items-center justify-center min-w-[28px] min-h-[28px]"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="GitHub"
                  >
                    <FaGithub className="text-xs sm:text-sm" />
                  </a>
                )}
                {airdrop.socialLinks.instagram && typeof airdrop.socialLinks.instagram === 'string' && airdrop.socialLinks.instagram.trim() !== '' && (
                  <a
                    href={airdrop.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-full hover:bg-[var(--macos-hover)] text-gray-600 dark:text-gray-300 hover:text-[#E1306C] dark:hover:text-[#F56040] transition-colors flex items-center justify-center min-w-[28px] min-h-[28px]"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Instagram"
                  >
                    <FaInstagram className="text-xs sm:text-sm" />
                  </a>
                )}
              </div>
            )}
            <span className="font-medium text-xs sm:text-sm">
              {typeof airdrop.views === 'number' ? airdrop.views : 0} views
            </span>
          </div>
        </div>

        {/* Claim button - shown when status is claim */}
        {airdrop.status === 'claim' && (
          <div className="mt-1">
            <a
              href={airdrop.claimUrl || airdrop.link}
              target="_blank"
              rel="noopener noreferrer"
              className="macos-button block w-full text-center bg-[var(--macos-danger)] text-white font-bold text-xs sm:text-sm py-1 sm:py-2 px-2 sm:px-4"
              onClick={(e) => e.stopPropagation()}
            >
              CLAIM REWARDS
            </a>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

// Memoize the component to prevent unnecessary re-renders
export default memo(AirdropCard);
