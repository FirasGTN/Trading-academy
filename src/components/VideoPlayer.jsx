const VideoPlayer = ({ src, title }) => (
  <div className="glass-card overflow-hidden p-3">
    <video src={src} controls className="h-72 w-full rounded-xl bg-black md:h-[430px]" />
    <p className="mt-3 text-sm text-brand-muted">{title}</p>
  </div>
);

export default VideoPlayer;
