"use client";

import { useId, useState, useSyncExternalStore } from "react";
import type { FormEvent, ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, Eye, EyeOff } from "lucide-react";
import { motionTokens } from "../../lib/motion-tokens";
import { avatar } from "../../lib/media";
import { Button } from "../../button/button";
import {
  glassSplitSigninCopy,
  glassSplitSigninImage,
  glassSplitSigninImageSize,
  providerMarks,
  type GlassSplitSigninImage,
  type GlassSplitSigninProvider,
} from "./glass-split-signin-data";
import styles from "./glass-split-signin.module.css";

export { glassSplitSigninCopy, glassSplitSigninImage, glassSplitSigninImageSize } from "./glass-split-signin-data";
export type { GlassSplitSigninImage, GlassSplitSigninProvider } from "./glass-split-signin-data";

const { duration, ease } = motionTokens;
const enter = [...ease.enter] as [number, number, number, number];
const exit = [...ease.exit] as [number, number, number, number];

const noSubscribe = () => () => {};
/** Reduced motion that matches the server on the first render, so hydration never disagrees. */
function useSafeReducedMotion() {
  const prefers = useReducedMotion();
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  return hydrated && Boolean(prefers);
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface GlassSplitSigninCredentials {
  email: string;
  password: string;
}

type Session = { email: string; via: string };
type Busy = "password" | GlassSplitSigninProvider | null;
type Errors = { email?: string; password?: string; form?: string };

export interface GlassSplitSigninProps {
  /** Product name next to the mark. */
  brand?: string;
  /** Your own logo. Defaults to the Halden layered panes mark. */
  logo?: ReactNode;
  /** Heading, set in Geist. */
  title?: ReactNode;
  description?: ReactNode;
  /** Prefilled email, handy for returning users. */
  defaultEmail?: string;
  /** Providers shown above the form, in order. Pass [] to hide them. */
  providers?: GlassSplitSigninProvider[];
  /** Line over the calm lower left of the render. Pass null to hide the testimonial. */
  quote?: ReactNode | null;
  author?: { name: string; role: string; avatar?: string };
  /** Signs in with email and password. Throw an Error to show its message under the form. Without it the preview simulates the request. */
  onSignIn?: (credentials: GlassSplitSigninCredentials) => void | Promise<void>;
  /** Starts a provider flow, with the same contract as onSignIn. */
  onProvider?: (provider: GlassSplitSigninProvider) => void | Promise<void>;
  onForgotPassword?: () => void;
  onCreateAccount?: () => void;
  /** Render paths per theme. Defaults to the shipped Blender renders in /media/blender/glass-split-signin/. */
  image?: GlassSplitSigninImage;
  /** Intrinsic size of your renders. Portrait frames around 5:6 fill the panel best. */
  imageSize?: { width: number; height: number };
  /** Alt text for the render. Defaults to "" because it is decoration beside the form. */
  imageAlt?: string;
  className?: string;
}

/** Halden: two rounded panes, the overlap cut out, echoing the layered glass in the render. */
function HaldenMark() {
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden="true" focusable="false" className={styles.mark}>
      <path
        fillRule="evenodd"
        d="M4.5 2h6A2.5 2.5 0 0 1 13 4.5V5h2.5A2.5 2.5 0 0 1 18 7.5v8a2.5 2.5 0 0 1-2.5 2.5h-6A2.5 2.5 0 0 1 7 15.5V15h-2.5A2.5 2.5 0 0 1 2 12.5v-8A2.5 2.5 0 0 1 4.5 2Zm4 3A1.5 1.5 0 0 0 7 6.5V15h3.5a2.5 2.5 0 0 0 2.5-2.5V5Z"
      />
    </svg>
  );
}

function ProviderMark({ id }: { id: GlassSplitSigninProvider }) {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={styles.providerMark}>
      <path d={providerMarks[id].path} fill="currentColor" />
    </svg>
  );
}

/** Simulated backend for the preview: the password "password" is rejected, anything of 8+ characters signs in. */
async function simulateSignIn({ password }: GlassSplitSigninCredentials) {
  await wait(900);
  if (password === "password") throw new Error("That password is incorrect. Try again or reset it.");
}

export function GlassSplitSignin({
  brand = glassSplitSigninCopy.brand,
  logo,
  title = glassSplitSigninCopy.title,
  description = glassSplitSigninCopy.description,
  defaultEmail = "maya@northwind.com",
  providers = ["google", "github"],
  quote = glassSplitSigninCopy.quote,
  author = glassSplitSigninCopy.author,
  onSignIn,
  onProvider,
  onForgotPassword,
  onCreateAccount,
  image = glassSplitSigninImage,
  imageSize = glassSplitSigninImageSize,
  imageAlt = "",
  className,
}: GlassSplitSigninProps) {
  const id = useId();
  const reduce = useSafeReducedMotion();
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<Busy>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const emailId = `${id}-email`, passwordId = `${id}-password`, errorId = `${id}-error`;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const next: Errors = {};
    if (!emailPattern.test(email.trim())) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = password ? "Passwords are at least 8 characters." : "Enter your password.";
    setErrors(next);
    setNote(null);
    if (next.email || next.password) return;
    setBusy("password");
    try {
      await (onSignIn ?? simulateSignIn)({ email: email.trim(), password });
      setSession({ email: email.trim(), via: "password" });
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : "Something went wrong. Try again." });
    } finally {
      setBusy(null);
    }
  }

  async function provider(p: GlassSplitSigninProvider) {
    if (busy) return;
    setErrors({});
    setNote(null);
    setBusy(p);
    try {
      await (onProvider ? onProvider(p) : wait(900));
      setSession({ email: email.trim() || defaultEmail, via: providerMarks[p].label });
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : `${providerMarks[p].label} sign in failed. Try again.` });
    } finally {
      setBusy(null);
    }
  }

  function signOut() {
    setSession(null);
    setPassword("");
    setShowPassword(false);
  }

  const swap = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: duration.fast } }, exit: { opacity: 0, transition: { duration: duration.instant } } }
    : {
        initial: { opacity: 0, y: 4, filter: "blur(2px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: duration.standard, ease: enter } },
        exit: { opacity: 0, y: -2, filter: "blur(2px)", transition: { duration: duration.exit, ease: exit } },
      };
  const message = errors.form ?? errors.password;
  const formError = errors.form;

  return (
    <MotionConfig reducedMotion="user">
      <section className={[styles.root, className].filter(Boolean).join(" ")} aria-label={typeof title === "string" ? title : "Sign in"}>
        <div className={styles.shell}>
          <div className={styles.media}>
            {/* Two theme renders share one box; CSS shows the one for the active theme. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.render} ${styles.lightOnly}`} src={image.light} alt={imageAlt} width={imageSize.width} height={imageSize.height} decoding="async" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={`${styles.render} ${styles.darkOnly}`} src={image.dark} alt={imageAlt} width={imageSize.width} height={imageSize.height} decoding="async" draggable={false} />
            {quote ? (
              <figure className={styles.quote}>
                <blockquote>{quote}</blockquote>
                <figcaption>
                  {author.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatar(author.avatar as Parameters<typeof avatar>[0])} alt="" width={32} height={32} decoding="async" />
                  ) : null}
                  <span>
                    <span className={styles.author}>{author.name}</span>
                    <span className={styles.role}>{author.role}</span>
                  </span>
                </figcaption>
              </figure>
            ) : null}
          </div>

          <div className={styles.side}>
            <div className={styles.brand}>
              {logo ?? <HaldenMark />}
              <span>{brand}</span>
            </div>

            <div className={styles.stage}>
              <AnimatePresence mode="popLayout" initial={false}>
                {session ? (
                  <motion.div key="done" className={styles.done} {...swap} role="status">
                    <DoneTick reduce={reduce} />
                    <h2 className={styles.title}>You are signed in</h2>
                    <p className={styles.description}>
                      Signed in as <span className={styles.strong}>{session.email}</span>
                      {session.via === "password" ? "." : ` with ${session.via}.`}
                    </p>
                    <Button variant="secondary" size="lg" className={styles.full} onClick={signOut}>Sign out</Button>
                  </motion.div>
                ) : (
                  <motion.div key="form" className={styles.formWrap} {...swap}>
                    <h2 className={styles.title}>{title}</h2>
                    <p className={styles.description}>{description}</p>

                    {providers.length ? (
                      <>
                        <div className={styles.providers} data-count={providers.length}>
                          {providers.map(p => (
                            <Button key={p} type="button" variant="secondary" size="lg" loading={busy === p} disabled={Boolean(busy) && busy !== p} onClick={() => provider(p)}>
                              <ProviderMark id={p} />
                              {providerMarks[p].label}
                            </Button>
                          ))}
                        </div>
                        <div className={styles.divider} role="separator"><span>or</span></div>
                      </>
                    ) : null}

                    <form className={styles.form} onSubmit={submit} noValidate aria-describedby={message ? errorId : undefined}>
                      <div className={styles.field}>
                        <label htmlFor={emailId}>Email</label>
                        <input
                          id={emailId}
                          className={styles.input}
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          spellCheck={false}
                          value={email}
                          aria-invalid={errors.email ? true : undefined}
                          aria-describedby={errors.email ? `${emailId}-error` : undefined}
                          onChange={event => { setEmail(event.target.value); if (errors.email || formError) setErrors(e => ({ ...e, email: undefined, form: undefined })); }}
                        />
                        <FieldMessage id={`${emailId}-error`} text={errors.email} reduce={reduce} />
                      </div>

                      <div className={styles.field}>
                        <div className={styles.labelRow}>
                          <label htmlFor={passwordId}>Password</label>
                          <button type="button" className={styles.link} onClick={() => { onForgotPassword?.(); setNote(`We sent a reset link to ${email.trim() || "your email"}.`); setErrors({}); }}>
                            Forgot password?
                          </button>
                        </div>
                        <div className={styles.inputWrap}>
                          <input
                            id={passwordId}
                            className={`${styles.input} ${styles.passwordInput}`}
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            value={password}
                            placeholder="At least 8 characters"
                            aria-invalid={errors.password || formError ? true : undefined}
                            aria-describedby={message ? errorId : undefined}
                            onChange={event => { setPassword(event.target.value); if (errors.password || formError) setErrors(e => ({ ...e, password: undefined, form: undefined })); }}
                          />
                          <button
                            type="button"
                            className={styles.reveal}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            aria-pressed={showPassword}
                            aria-controls={passwordId}
                            onClick={() => setShowPassword(v => !v)}
                          >
                            <AnimatePresence mode="popLayout" initial={false}>
                              <motion.span
                                key={showPassword ? "hide" : "show"}
                                className={styles.revealIcon}
                                initial={{ opacity: 0, scale: reduce ? 1 : 0.8 }}
                                animate={{ opacity: 1, scale: 1, transition: { duration: duration.fast, ease: enter } }}
                                exit={{ opacity: 0, scale: reduce ? 1 : 0.8, transition: { duration: duration.instant } }}
                              >
                                {showPassword ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
                              </motion.span>
                            </AnimatePresence>
                          </button>
                        </div>
                        <FieldMessage id={errorId} text={message} reduce={reduce} />
                      </div>

                      <Button type="submit" size="lg" className={styles.full} loading={busy === "password"} disabled={Boolean(busy) && busy !== "password"}>
                        Sign in
                      </Button>
                    </form>

                    <p className={styles.footnote} aria-live="polite">
                      <AnimatePresence mode="popLayout" initial={false}>
                        {note ? (
                          <motion.span key="note" className={styles.note} {...swap}><Check size={14} strokeWidth={2} aria-hidden="true" />{note}</motion.span>
                        ) : (
                          <motion.span key="new" {...swap}>
                            New to {brand}?{" "}
                            <button type="button" className={styles.link} onClick={onCreateAccount}>Create an account</button>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <p className={styles.legal}>By continuing you agree to the Terms and Privacy policy.</p>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

/** A refined drawn tick on a hairline rail, no filled circle: it draws in once when the signed in state appears. */
function DoneTick({ reduce }: { reduce: boolean }) {
  return (
    <svg className={styles.doneTick} width={40} height={40} viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
      <rect className={styles.doneRail} x={0.5} y={0.5} width={39} height={39} rx={19.5} />
      <motion.path
        d="M13 20.5l4.75 4.75L27.5 15"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1, transition: { duration: duration.standard, ease: enter, delay: duration.instant } }}
      />
    </svg>
  );
}

function FieldMessage({ id, text, reduce }: { id: string; text?: string; reduce: boolean }) {
  return (
    <div className={styles.messageSlot} aria-live="polite">
      <AnimatePresence initial={false}>
        {text ? (
          <motion.p
            key={text}
            id={id}
            className={styles.error}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto", transition: reduce ? { duration: duration.fast } : { ...motionTokens.spring.smooth, opacity: { duration: duration.fast } } }}
            exit={{ opacity: 0, height: 0, transition: { duration: duration.exit, ease: exit } }}
          >
            <span className={styles.errorInner}><AlertCircle size={14} strokeWidth={1.75} aria-hidden="true" />{text}</span>
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default GlassSplitSignin;
