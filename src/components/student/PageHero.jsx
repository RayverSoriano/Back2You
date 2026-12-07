import { useData } from '../../context/DataContext'
import { CAMPUS_PHOTO, hideOnError } from '../../utils/photos'

/**
 * The wide campus-blue banner used at the top of every student page.
 * Home / Browse / My Items show the campus photo; other pages pass `art`.
 */
export default function PageHero({
  eyebrow,
  title,
  highlight,
  subtitle,
  photo,
  art = null,
  size = 'lg',
  children,
}) {
  const compact = size === 'sm'
  const { campus } = useData()
  const bannerPhoto = photo === undefined ? campus?.banner || CAMPUS_PHOTO : photo

  return (
    <section
      className={`hero-navy relative isolate overflow-hidden rounded-[22px] text-white sm:rounded-[26px] ${
        compact ? 'px-5 py-4 sm:px-7 sm:py-5' : 'px-5 pb-6 pt-7 sm:px-9 sm:pb-8 sm:pt-9'
      }`}
    >
      {/* campus photo, full-bleed with a navy overlay for legibility */}
      {bannerPhoto && (
        <div className="pointer-events-none absolute inset-0 -z-10">
          <img
            src={bannerPhoto}
            alt=""
            onError={hideOnError}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-900/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/50 via-transparent to-navy-950/10" />
        </div>
      )}

      {/* soft light bloom */}
      <div className="pointer-events-none absolute -left-24 -top-32 -z-10 h-72 w-72 rounded-full bg-primary-400/25 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-navy-950/40 to-transparent" />

      <div className="relative flex items-start justify-between gap-4">
        <div className={`min-w-0 flex-1 ${compact ? 'max-w-xl' : 'max-w-2xl'}`}>
          {eyebrow && (
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary-200/90">
              {eyebrow}
            </p>
          )}
          <h1
            className={`font-bold leading-[1.12] tracking-[-0.02em] drop-shadow-sm ${
              compact ? 'text-[21px] sm:text-[25px]' : 'text-[27px] sm:text-[38px]'
            }`}
          >
            {title}
            {highlight && (
              <>
                <br />
                <span className="text-primary-200">{highlight}</span>
              </>
            )}
          </h1>
          {subtitle && (
            <p
              className={`text-white/75 ${
                compact ? 'mt-1.5 text-[11.5px] sm:text-[12.5px]' : 'mt-2.5 max-w-lg text-[12.5px] sm:text-[14px]'
              }`}
            >
              {subtitle}
            </p>
          )}
          {children && <div className={compact ? 'mt-3' : 'mt-5'}>{children}</div>}
        </div>

        {art && (
          <div className="relative hidden shrink-0 sm:block">
            <span className="absolute -left-3 top-1 h-2 w-2 rounded-full bg-amber-300/90" />
            <span className="absolute -right-2 top-8 h-1.5 w-1.5 rounded-full bg-sky-300/80" />
            <span className="absolute -bottom-1 left-6 h-1.5 w-1.5 rounded-full bg-white/60" />
            <div className="grid h-24 w-24 rotate-3 place-items-center rounded-[26px] bg-white/12 ring-1 ring-white/25 backdrop-blur-sm sm:h-28 sm:w-28">
              {art}
            </div>
          </div>
        )}
      </div>

      {!compact && !art && (
        <span className="pointer-events-none absolute bottom-6 right-6 hidden -rotate-2 text-right font-script text-[20px] leading-[1.05] text-white/90 sm:block lg:right-8 lg:text-[23px]">
          Together
          <br />
          <span className="text-primary-200">on Campus</span>
          <span className="ml-1 align-super text-amber-300">✦</span>
        </span>
      )}
    </section>
  )
}
