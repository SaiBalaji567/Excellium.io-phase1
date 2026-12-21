// Single source of truth for the visible FAQ and its FAQPage structured data.
// Keep answers factual and keep this file in sync with the landing page UI.
export const faqs = [
    {
        question: "What is Niveshak.ai?",
        answer:
            "Niveshak is your AI trading companion. Tell it a strategy idea in plain English and it helps structure the rules, review the plan, run a historical backtest, and generate strategy code for supported platforms.",
    },
    {
        question: "Do I need coding experience to use Niveshak.ai?",
        answer:
            "No. Describe your rules in plain English. Niveshak helps structure them and generate code, but you should review every rule before testing or deploying it.",
    },
    {
        question: "Which platforms does Niveshak support?",
        answer:
            "The current workflows focus on Pine Script v6 for TradingView and MQL5 for MetaTrader 5. Support for other platforms may be added later.",
    },
    {
        question: "How does Niveshak help build a trading strategy?",
        answer:
            "Niveshak interprets your idea, lists the rules it understood, flags missing or conflicting rules, and helps refine risk limits before you test the strategy.",
    },
    {
        question: "Can AI guarantee profitable trades?",
        answer:
            "No. Markets are uncertain and a strategy can lose money. Niveshak is a research and drafting companion, not a promise of profit or financial advice.",
    },
    {
        question: "How do I backtest a trading strategy without writing code?",
        answer:
            "Describe the entry, exit, filters, and risk rules in plain language. Niveshak turns them into a strategy specification, runs it on historical candles, and shows metrics and a trade log you can inspect.",
    },
    {
        question: "Is a backtest the same as live trading performance?",
        answer:
            "No. A backtest is a historical simulation using available market data and the strategy model. Slippage, spreads, and live conditions can differ, so simulated results do not guarantee future results.",
    },
    {
        question: "What market data does Niveshak use for backtests?",
        answer:
            "Niveshak uses historical candles from configured market data providers. The result page shows the data source, symbol, timeframe, and bar count so you can see what was tested.",
    },
    {
        question: "Does Niveshak place real broker orders?",
        answer:
            "No. Deployment runs as paper trading with simulated money and real market candles. Niveshak does not send orders to a broker or exchange.",
    },
    {
        question: "What is paper trading and how is it different from live trading?",
        answer:
            "Paper trading simulates entries, exits, and account balance using real market prices but no real money. It lets you observe a strategy before deciding whether live execution is appropriate.",
    },
    {
        question: "Can Niveshak convert Pine Script strategies to MQL5?",
        answer:
            "Niveshak can generate strategy code for Pine Script v6 and MQL5 from the same reviewed rule set. It is not a guaranteed line-by-line converter for existing third-party code.",
    },
    {
        question: "Which markets can I test with Niveshak?",
        answer:
            "The workspace includes forex, indices, commodities, crypto, and stock symbols. Availability depends on the selected market data provider.",
    },
    {
        question: "How do I review an AI-generated strategy before using it?",
        answer:
            "Check each entry, exit, filter, stop-loss, take-profit, and risk rule. Run a backtest, inspect the trade log and drawdown, then paper trade before considering any live use.",
    },
    {
        question: "Can Niveshak execute trades automatically?",
        answer:
            "Deployed strategies are evaluated automatically in paper trading with simulated money. Real broker execution is not connected.",
    },
    {
        question: "Is my strategy data private?",
        answer:
            "When you are signed in, strategies and related workspace data are associated with your account and access is restricted by row-level security. Do not share your account credentials.",
    },
    {
        question: "Does Niveshak provide financial advice?",
        answer:
            "No. Niveshak helps with strategy drafting, analysis, backtesting, and simulation. You are responsible for your own trading decisions and risk management.",
    },
];
