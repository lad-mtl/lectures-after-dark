import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MailWarning, XCircle } from 'lucide-react';
import styles from './NewsletterStatus.module.css';

const statusContent = {
    unsubscribed: {
        icon: CheckCircle2,
        title: 'You’ve been unsubscribed',
        message: 'We recorded your opt-out for the previous mailing list. To manage your current subscription, use the link in your latest newsletter.',
    },
    'feedback-unsubscribed': {
        icon: CheckCircle2,
        title: 'You’ve been unsubscribed',
        message: 'You will no longer receive post-event feedback emails from Lectures After Dark.',
    },
    invalid: {
        icon: XCircle,
        title: 'This link is no longer valid',
        message: 'Use the unsubscribe link in your latest email or contact core@lecturesafterdark.ca.',
    },
    default: {
        icon: MailWarning,
        title: 'Newsletter preferences',
        message: 'Use the unsubscribe link in your latest newsletter to update your preferences.',
    },
};

const NewsletterStatus = () => {
    const [searchParams] = useSearchParams();
    const state = searchParams.get('state');
    const content = state === 'unsubscribed' || state === 'feedback-unsubscribed' || state === 'invalid'
        ? statusContent[state]
        : statusContent.default;
    const Icon = content.icon;

    return (
        <div className={styles.page}>
            <section className={styles.card}>
                <header className={styles.cardHeader}>
                    <p className={styles.brand}>Lectures After Dark</p>
                    <p className={styles.tagline}>Intellectual nightlife for the modern mind</p>
                </header>
                <div className={styles.cardBody}>
                    <Icon className={styles.icon} size={38} aria-hidden="true" />
                    <p className={styles.eyebrow}>{state === 'feedback-unsubscribed' ? 'Event feedback' : 'Newsletter'}</p>
                    <h1 className={styles.title}>{content.title}</h1>
                    <p className={styles.message}>{content.message}</p>
                    <Link to="/" className={styles.link}>Return home</Link>
                </div>
            </section>
        </div>
    );
};

export default NewsletterStatus;
