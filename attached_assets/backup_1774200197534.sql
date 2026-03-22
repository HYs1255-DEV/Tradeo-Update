--
-- PostgreSQL database dump
--

\restrict vadTXcbedvhVuI65CEUFYLmPFPVHX30SBiSB6OxeveqzcQlTh5thnhDSzaxlltm

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activity_log; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_log (
    id integer NOT NULL,
    admin_user_id integer,
    admin_email text,
    action_type text NOT NULL,
    target_user text NOT NULL,
    target_user_id text NOT NULL,
    result text DEFAULT 'Success'::text NOT NULL,
    details text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.activity_log OWNER TO postgres;

--
-- Name: activity_log_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_log_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.activity_log_id_seq OWNER TO postgres;

--
-- Name: activity_log_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_log_id_seq OWNED BY public.activity_log.id;


--
-- Name: admin_notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_notifications (
    id integer NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    type text DEFAULT 'info'::text NOT NULL,
    recipient_scope text DEFAULT 'all'::text NOT NULL,
    recipient_user_id integer,
    recipient_name text,
    sent_by_admin_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.admin_notifications OWNER TO postgres;

--
-- Name: admin_notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admin_notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admin_notifications_id_seq OWNER TO postgres;

--
-- Name: admin_notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admin_notifications_id_seq OWNED BY public.admin_notifications.id;


--
-- Name: bot_instance_events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bot_instance_events (
    id integer NOT NULL,
    instance_id integer NOT NULL,
    user_id integer NOT NULL,
    event_type text NOT NULL,
    description text NOT NULL,
    metadata text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.bot_instance_events OWNER TO postgres;

--
-- Name: bot_instance_events_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bot_instance_events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bot_instance_events_id_seq OWNER TO postgres;

--
-- Name: bot_instance_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bot_instance_events_id_seq OWNED BY public.bot_instance_events.id;


--
-- Name: bot_instances; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bot_instances (
    id integer NOT NULL,
    user_id integer NOT NULL,
    group_id text NOT NULL,
    instance_number integer DEFAULT 1 NOT NULL,
    bot_name text NOT NULL,
    bot_strategy_id integer,
    pair text NOT NULL,
    strategy_type text NOT NULL,
    risk_level text NOT NULL,
    description text,
    invested_amount numeric(14,2) NOT NULL,
    locked_capital numeric(14,2) DEFAULT '0'::numeric NOT NULL,
    current_value numeric(14,2) NOT NULL,
    profit numeric(14,2) NOT NULL,
    profit_pct numeric(8,2) NOT NULL,
    realized_pnl numeric(14,2) DEFAULT '0'::numeric NOT NULL,
    unrealized_pnl numeric(14,2) DEFAULT '0'::numeric NOT NULL,
    win_rate integer DEFAULT 0 NOT NULL,
    total_trades integer DEFAULT 0 NOT NULL,
    open_positions integer DEFAULT 0 NOT NULL,
    closed_positions integer DEFAULT 0 NOT NULL,
    best_trade numeric(10,2),
    worst_trade numeric(10,2),
    status text DEFAULT 'Active'::text NOT NULL,
    admin_note text,
    entry_date text NOT NULL,
    last_activity text,
    started_at timestamp without time zone,
    paused_at timestamp without time zone,
    closed_at timestamp without time zone,
    last_execution_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.bot_instances OWNER TO postgres;

--
-- Name: bot_instances_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bot_instances_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bot_instances_id_seq OWNER TO postgres;

--
-- Name: bot_instances_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bot_instances_id_seq OWNED BY public.bot_instances.id;


--
-- Name: bot_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bot_requests (
    id integer NOT NULL,
    user_id integer NOT NULL,
    bot_name text NOT NULL,
    request_type text DEFAULT 'access'::text NOT NULL,
    capital_amount numeric(14,2),
    status text DEFAULT 'Pending'::text NOT NULL,
    admin_note text,
    assigned_date text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.bot_requests OWNER TO postgres;

--
-- Name: bot_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bot_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bot_requests_id_seq OWNER TO postgres;

--
-- Name: bot_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bot_requests_id_seq OWNED BY public.bot_requests.id;


--
-- Name: bots; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bots (
    id integer NOT NULL,
    name text NOT NULL,
    pair text NOT NULL,
    strategy text NOT NULL,
    risk text NOT NULL,
    price numeric(10,2) NOT NULL,
    win_rate integer DEFAULT 0 NOT NULL,
    avg_monthly_return text DEFAULT '—'::text NOT NULL,
    min_deposit numeric(10,2) DEFAULT '500'::numeric NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    category text DEFAULT 'General'::text NOT NULL,
    vip_only boolean DEFAULT false NOT NULL,
    active boolean DEFAULT true NOT NULL
);


ALTER TABLE public.bots OWNER TO postgres;

--
-- Name: bots_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bots_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bots_id_seq OWNER TO postgres;

--
-- Name: bots_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bots_id_seq OWNED BY public.bots.id;


--
-- Name: deletion_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.deletion_requests (
    id integer NOT NULL,
    user_id integer NOT NULL,
    reason text,
    status text DEFAULT 'Pending'::text NOT NULL,
    admin_note text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.deletion_requests OWNER TO postgres;

--
-- Name: deletion_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.deletion_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.deletion_requests_id_seq OWNER TO postgres;

--
-- Name: deletion_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.deletion_requests_id_seq OWNED BY public.deletion_requests.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    user_id integer NOT NULL,
    message text NOT NULL,
    type text DEFAULT 'info'::text NOT NULL,
    read boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_id_seq OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: password_reset_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.password_reset_tokens (
    id integer NOT NULL,
    user_id integer NOT NULL,
    token text NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    used_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.password_reset_tokens OWNER TO postgres;

--
-- Name: password_reset_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.password_reset_tokens_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.password_reset_tokens_id_seq OWNER TO postgres;

--
-- Name: password_reset_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.password_reset_tokens_id_seq OWNED BY public.password_reset_tokens.id;


--
-- Name: payment_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment_requests (
    id text NOT NULL,
    bot_request_id text,
    user_id integer NOT NULL,
    bot_name text NOT NULL,
    monthly_price numeric(10,2) NOT NULL,
    status text DEFAULT 'AwaitingPayment'::text NOT NULL,
    admin_note text,
    expiry_date text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.payment_requests OWNER TO postgres;

--
-- Name: sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sessions (
    id integer NOT NULL,
    user_id integer NOT NULL,
    session_token text NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.sessions OWNER TO postgres;

--
-- Name: sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sessions_id_seq OWNER TO postgres;

--
-- Name: sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.sessions_id_seq OWNED BY public.sessions.id;


--
-- Name: transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.transactions (
    id text NOT NULL,
    user_id integer NOT NULL,
    bot text NOT NULL,
    pair text NOT NULL,
    type text NOT NULL,
    amount text NOT NULL,
    pnl text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.transactions OWNER TO postgres;

--
-- Name: user_bot_access; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_bot_access (
    id integer NOT NULL,
    user_id integer NOT NULL,
    bot_name text NOT NULL,
    bot_strategy_id integer,
    status text DEFAULT 'active'::text NOT NULL,
    granted_at timestamp without time zone DEFAULT now() NOT NULL,
    granted_by_admin_id integer,
    last_payment_at timestamp without time zone,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.user_bot_access OWNER TO postgres;

--
-- Name: user_bot_access_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_bot_access_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.user_bot_access_id_seq OWNER TO postgres;

--
-- Name: user_bot_access_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_bot_access_id_seq OWNED BY public.user_bot_access.id;


--
-- Name: user_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_profiles (
    id integer NOT NULL,
    user_id integer NOT NULL,
    balance numeric(14,2) DEFAULT '0'::numeric NOT NULL,
    locked_balance numeric(14,2) DEFAULT '0'::numeric NOT NULL,
    access_level text DEFAULT 'Standard'::text NOT NULL,
    status text DEFAULT 'Active'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.user_profiles OWNER TO postgres;

--
-- Name: user_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_profiles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.user_profiles_id_seq OWNER TO postgres;

--
-- Name: user_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_profiles_id_seq OWNED BY public.user_profiles.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email text NOT NULL,
    display_name text NOT NULL,
    password_hash text NOT NULL,
    role text DEFAULT 'user'::text NOT NULL,
    email_verified boolean DEFAULT false NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    closed_note text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallet_transactions (
    id integer NOT NULL,
    user_id integer NOT NULL,
    type text NOT NULL,
    direction text NOT NULL,
    amount numeric(14,2) NOT NULL,
    balance_before_available numeric(14,2) NOT NULL,
    balance_after_available numeric(14,2) NOT NULL,
    balance_before_locked numeric(14,2) NOT NULL,
    balance_after_locked numeric(14,2) NOT NULL,
    reference_type text,
    reference_id text,
    description text NOT NULL,
    created_by_admin_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.wallet_transactions OWNER TO postgres;

--
-- Name: wallet_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.wallet_transactions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.wallet_transactions_id_seq OWNER TO postgres;

--
-- Name: wallet_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.wallet_transactions_id_seq OWNED BY public.wallet_transactions.id;


--
-- Name: withdrawal_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.withdrawal_requests (
    id text NOT NULL,
    user_id integer NOT NULL,
    amount numeric(14,2) NOT NULL,
    network_fee numeric(14,4) NOT NULL,
    final_amount numeric(14,4) NOT NULL,
    method text NOT NULL,
    wallet text NOT NULL,
    notes text,
    status text DEFAULT 'Submitted'::text NOT NULL,
    admin_note text,
    processed_date text,
    tx_hash text,
    rejection_reason text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.withdrawal_requests OWNER TO postgres;

--
-- Name: activity_log id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_log ALTER COLUMN id SET DEFAULT nextval('public.activity_log_id_seq'::regclass);


--
-- Name: admin_notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_notifications ALTER COLUMN id SET DEFAULT nextval('public.admin_notifications_id_seq'::regclass);


--
-- Name: bot_instance_events id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bot_instance_events ALTER COLUMN id SET DEFAULT nextval('public.bot_instance_events_id_seq'::regclass);


--
-- Name: bot_instances id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bot_instances ALTER COLUMN id SET DEFAULT nextval('public.bot_instances_id_seq'::regclass);


--
-- Name: bot_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bot_requests ALTER COLUMN id SET DEFAULT nextval('public.bot_requests_id_seq'::regclass);


--
-- Name: bots id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bots ALTER COLUMN id SET DEFAULT nextval('public.bots_id_seq'::regclass);


--
-- Name: deletion_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deletion_requests ALTER COLUMN id SET DEFAULT nextval('public.deletion_requests_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: password_reset_tokens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.password_reset_tokens ALTER COLUMN id SET DEFAULT nextval('public.password_reset_tokens_id_seq'::regclass);


--
-- Name: sessions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions ALTER COLUMN id SET DEFAULT nextval('public.sessions_id_seq'::regclass);


--
-- Name: user_bot_access id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_bot_access ALTER COLUMN id SET DEFAULT nextval('public.user_bot_access_id_seq'::regclass);


--
-- Name: user_profiles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_profiles ALTER COLUMN id SET DEFAULT nextval('public.user_profiles_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: wallet_transactions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions ALTER COLUMN id SET DEFAULT nextval('public.wallet_transactions_id_seq'::regclass);


--
-- Data for Name: activity_log; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.activity_log (id, admin_user_id, admin_email, action_type, target_user, target_user_id, result, details, created_at) FROM stdin;
23	1	admin@tradeo.io	Bot Request Approved	Test Client	7	Approved	Alpha Scalper (access)	2026-03-21 17:14:23.418187
24	1	admin@tradeo.io	Deletion Rejected	Martinez Loslos	6	Rejected		2026-03-21 17:18:11.334712
25	1	admin@tradeo.io	Bot Request Rejected	Martinez Loslos	6	Rejected	Alpha Scalper (access)	2026-03-21 17:18:40.57018
26	1	admin@tradeo.io	Bot Request Approved	Martinez Loslos	6	Approved	Momentum Pro (access)	2026-03-21 17:20:45.444817
27	1	admin@tradeo.io	Payment Request Generated	Martinez Loslos	6	Sent	Momentum Pro ($99/mo)	2026-03-21 17:20:48.3117
28	1	admin@tradeo.io	Payment PaymentReceived	Martinez Loslos	6	PaymentReceived	Momentum Pro	2026-03-21 17:20:50.248948
29	1	admin@tradeo.io	Bot Request Approved	Test Leo	8	Approved	Momentum Pro (access)	2026-03-21 17:35:53.676864
30	1	admin@tradeo.io	Bot Request Rejected	Martinez Loslos	6	Rejected	Grid Master (access)	2026-03-21 17:43:48.729101
31	1	admin@tradeo.io	Bot Request Approved	Martinez Loslos	6	Approved	Alpha Scalper (access)	2026-03-21 17:59:40.226312
32	1	admin@tradeo.io	Payment Request Generated	Martinez Loslos	6	Sent	Alpha Scalper ($149/mo)	2026-03-21 17:59:42.013609
33	1	admin@tradeo.io	Payment PaymentReceived	Martinez Loslos	6	PaymentReceived	Alpha Scalper	2026-03-21 17:59:43.386473
34	1	admin@tradeo.io	Deletion Approved	Leo Lewood	5	Approved		2026-03-21 18:02:13.287181
35	1	admin@tradeo.io	Notification Sent	Leo Lewood	5	Delivered	ACC	2026-03-21 18:05:01.104567
36	1	admin@tradeo.io	Notification Sent	Leo Lewood	5	Delivered	BAN	2026-03-21 18:06:28.458518
37	1	admin@tradeo.io	Withdrawal Approved	Martinez Loslos	6	Approved	WD-1584 — $500 BTC	2026-03-21 18:07:45.01611
38	1	admin@tradeo.io	Withdrawal Sent	Martinez Loslos	6	Sent	WD-1584 — $500 BTC	2026-03-21 18:08:03.169661
39	1	admin@tradeo.io	Bot Request Approved	Martinez Loslos	6	Approved	Alpha Scalper (access)	2026-03-21 18:09:10.354143
40	1	admin@tradeo.io	Payment Request Generated	Martinez Loslos	6	Sent	Alpha Scalper ($149/mo)	2026-03-21 18:09:11.934813
41	1	admin@tradeo.io	Payment Cancelled	Martinez Loslos	6	Cancelled	Alpha Scalper	2026-03-21 18:09:32.032401
42	1	admin@tradeo.io	Bot Request Approved — Awaiting Payment	Leo Lewood	5	AwaitingPayment	VoltaEdge (access)	2026-03-21 18:31:59.678518
43	1	admin@tradeo.io	Bot Request Payment Confirmed	Leo Lewood	5	Approved	VoltaEdge (access)	2026-03-21 18:32:10.728399
44	1	admin@tradeo.io	Account Deleted	Leo Lewood	5	Closed	Ok.	2026-03-21 18:37:16.895949
45	1	admin@tradeo.io	Bot Request Approved — Awaiting Payment	Martinez Loslos	6	AwaitingPayment	TitanFlow (access)	2026-03-21 18:40:33.876617
46	1	admin@tradeo.io	Payment Request Generated	Martinez Loslos	6	Sent	TitanFlow ($149/mo)	2026-03-21 18:40:51.940546
47	1	admin@tradeo.io	Bot Request Payment Confirmed	Martinez Loslos	6	Approved	TitanFlow (access)	2026-03-21 18:41:46.647264
48	1	admin@tradeo.io	Instance Updated	Martinez Loslos	6	Success	Instance #1 (Alpha Scalper): Status changed from Active to Paused	2026-03-21 20:03:23.066025
49	1	admin@tradeo.io	Instance Updated	Martinez Loslos	6	Success	Instance #1 (Alpha Scalper): Status changed from Paused to Active	2026-03-21 20:03:26.060652
50	1	admin@tradeo.io	Instance Updated	Martinez Loslos	6	Success	Instance #1 (TitanFlow): Status changed from Closed to Active	2026-03-21 20:10:25.668775
51	1	admin@tradeo.io	Instance Updated	Martinez Loslos	6	Success	Instance #1 (TitanFlow): P&L adjusted by +$156	2026-03-21 20:10:54.271332
52	1	admin@tradeo.io	User Updated	Martinez Loslos	6	Success	debited -$5000.00	2026-03-21 21:23:51.152948
53	1	admin@tradeo.io	Withdrawal Approved	Martinez Loslos	6	Approved	WD-44C4 — $700.00 BTC	2026-03-21 21:26:50.76218
54	1	admin@tradeo.io	Withdrawal Sent	Martinez Loslos	6	Sent	WD-44C4 — $700.00 BTC	2026-03-21 21:26:51.572255
55	1	admin@tradeo.io	User Updated	Leo Lewood	5	Success	status→Suspended	2026-03-21 21:31:58.336205
56	1	admin@tradeo.io	User Updated	Leo Lewood	5	Success	status→Active	2026-03-21 21:32:01.037503
57	1	admin@tradeo.io	User Updated	Leo Lokwood	9	Success	credited +$1000.00	2026-03-21 21:32:34.044096
58	1	admin@tradeo.io	Bot Request Approved — Awaiting Payment	Leo Lokwood	9	AwaitingPayment	NovaGrid X (access)	2026-03-21 21:34:08.988141
59	1	admin@tradeo.io	Payment Request Generated	Leo Lokwood	9	Sent	NovaGrid X ($89/mo)	2026-03-21 21:34:13.606492
60	1	admin@tradeo.io	Payment PaymentReceived	Leo Lokwood	9	PaymentReceived	NovaGrid X	2026-03-21 21:34:59.230305
61	1	admin@tradeo.io	Withdrawal Rejected	Leo Lokwood	9	Rejected	WD-4548 — $200.00 BTC	2026-03-22 02:09:24.330734
62	1	admin@tradeo.io	Withdrawal Approved	Leo Lokwood	9	Approved	WD-842F — $500.00 BTC	2026-03-22 02:10:36.478405
63	1	admin@tradeo.io	Withdrawal Sent	Leo Lokwood	9	Sent	WD-842F — $500.00 BTC	2026-03-22 02:10:51.665595
64	1	admin@tradeo.io	Instance Updated	Leo Lokwood	9	Success	Instance #3 (NovaGrid X): Status changed from Active to Locked	2026-03-22 02:11:51.775611
65	1	admin@tradeo.io	Instance Updated	Leo Lokwood	9	Success	Instance #3 (NovaGrid X): Status changed from Locked to Active	2026-03-22 02:16:22.341621
66	1	admin@tradeo.io	Withdrawal Approved	Leo Lokwood	9	Approved	WD-C232 — $300.00 BTC	2026-03-22 16:26:20.647933
67	1	admin@tradeo.io	Withdrawal Sent	Leo Lokwood	9	Sent	WD-C232 — $300.00 BTC	2026-03-22 16:26:24.974196
68	1	admin@tradeo.io	User Updated	Leo Lokwood	9	Success	credited +$10000.00	2026-03-22 16:28:12.52591
69	1	admin@tradeo.io	Bot Request Approved — Awaiting Payment	Leo Lokwood	9	AwaitingPayment	Alpha Scalper (access)	2026-03-22 16:28:43.20135
70	1	admin@tradeo.io	Bot Request Payment Confirmed	Leo Lokwood	9	Approved	Alpha Scalper (access)	2026-03-22 16:28:44.635105
71	1	admin@tradeo.io	Bot Request Approved — Awaiting Payment	Leo Lokwood	9	AwaitingPayment	Momentum Pro (access)	2026-03-22 16:30:29.865899
72	1	admin@tradeo.io	Payment Request Generated	Leo Lokwood	9	Sent	Momentum Pro ($99/mo)	2026-03-22 16:30:32.3514
73	1	admin@tradeo.io	Bot Request Payment Confirmed	Leo Lokwood	9	Approved	Momentum Pro (access)	2026-03-22 16:32:53.198397
74	1	admin@tradeo.io	Bot Request Approved — Awaiting Payment	Leo Lokwood	9	AwaitingPayment	Grid Master (access)	2026-03-22 16:33:18.172986
75	1	admin@tradeo.io	Bot Request Payment Confirmed	Leo Lokwood	9	Approved	Grid Master (access)	2026-03-22 16:33:22.356914
76	1	admin@tradeo.io	Bot Request Approved — Awaiting Payment	Leo Lokwood	9	AwaitingPayment	VoltaEdge (access)	2026-03-22 16:37:42.828306
77	1	admin@tradeo.io	Payment Request Generated	Leo Lokwood	9	Sent	VoltaEdge ($119/mo)	2026-03-22 16:37:45.282943
\.


--
-- Data for Name: admin_notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_notifications (id, title, message, type, recipient_scope, recipient_user_id, recipient_name, sent_by_admin_id, created_at) FROM stdin;
7	ACC	HI LEO LEWOOD !	warning	5	5	Leo Lewood	1	2026-03-21 18:05:01.098296
8	BAN	YOU ARE BANNED FROM TRADEO !	error	5	5	Leo Lewood	1	2026-03-21 18:06:28.420528
\.


--
-- Data for Name: bot_instance_events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bot_instance_events (id, instance_id, user_id, event_type, description, metadata, created_at) FROM stdin;
1	13	6	admin_adjustment	Status changed from Active to Paused	{"adminId":1,"adminEmail":"admin@tradeo.io"}	2026-03-21 20:03:23.062782
2	13	6	admin_adjustment	Status changed from Paused to Active	{"adminId":1,"adminEmail":"admin@tradeo.io"}	2026-03-21 20:03:26.05851
3	15	6	paused	Instance #1 paused by user.	\N	2026-03-21 20:06:03.745597
4	15	6	resumed	Instance #1 resumed by user.	\N	2026-03-21 20:06:07.128636
5	15	6	paused	Instance #1 paused by user.	\N	2026-03-21 20:06:08.978006
6	15	6	resumed	Instance #1 resumed by user.	\N	2026-03-21 20:06:15.495576
7	15	6	closed	Instance #1 closed. $3,517.3 returned to balance.	{"returnValue":3517.3,"newBalance":3517.3}	2026-03-21 20:09:18.78561
8	15	6	admin_adjustment	Status changed from Closed to Active	{"adminId":1,"adminEmail":"admin@tradeo.io"}	2026-03-21 20:10:25.666529
9	15	6	admin_adjustment	P&L adjusted by +$156	{"adminId":1,"adminEmail":"admin@tradeo.io"}	2026-03-21 20:10:54.268342
10	15	6	closed	Instance #1 closed. $3,673.3 returned to balance.	{"returnValue":3673.3,"newBalance":3673.3}	2026-03-21 20:11:24.658242
11	13	6	closed	Instance #1 closed. $2,000.03 returned to balance.	{"returnValue":2000.03,"newBalance":2000.03}	2026-03-21 21:24:30.003112
12	16	9	created	Instance created for NovaGrid X via payment confirmation.	{"capitalAmount":1000,"paymentRequestId":"PAY-2E25B8"}	2026-03-21 21:34:59.221856
13	16	9	paused	Instance #1 paused by user.	\N	2026-03-22 01:32:47.880179
14	16	9	closed	Instance #1 closed. $993.69 returned to balance.	{"returnValue":993.69,"newBalance":1993.69}	2026-03-22 01:32:57.23462
15	17	9	created	New instance #2 created for NovaGrid X with $100 capital.	{"amount":100,"instanceNumber":2}	2026-03-22 01:37:36.735755
16	17	9	paused	Instance #2 paused by user.	\N	2026-03-22 01:40:48.263638
17	17	9	resumed	Instance #2 resumed by user.	\N	2026-03-22 01:55:36.676065
18	17	9	paused	Instance #2 paused by user.	\N	2026-03-22 01:56:29.696543
19	17	9	resumed	Instance #2 resumed by user.	\N	2026-03-22 01:56:37.608209
20	18	9	created	New instance #3 created for NovaGrid X with $100 capital.	{"amount":100,"instanceNumber":3}	2026-03-22 02:00:45.101422
21	17	9	closed	Instance #2 closed. $100.55 returned to balance.	{"returnValue":100.55,"newBalance":1894.24}	2026-03-22 02:01:45.532144
22	18	9	admin_adjustment	Status changed from Active to Locked	{"adminId":1,"adminEmail":"admin@tradeo.io"}	2026-03-22 02:11:51.772376
23	18	9	admin_adjustment	Status changed from Locked to Active	{"adminId":1,"adminEmail":"admin@tradeo.io"}	2026-03-22 02:16:22.338367
24	18	9	paused	Instance #3 paused by user.	\N	2026-03-22 02:16:30.5757
25	18	9	resumed	Instance #3 resumed by user.	\N	2026-03-22 02:16:31.568427
26	18	9	paused	Instance #3 paused by user.	\N	2026-03-22 02:52:00.665835
27	18	9	resumed	Instance #3 resumed by user.	\N	2026-03-22 02:52:07.119234
28	18	9	closed	Instance #3 closed. $100.62 returned to balance.	{"returnValue":100.62,"newBalance":1194.86}	2026-03-22 03:30:08.29216
29	19	9	created	New instance #4 created for NovaGrid X with $1,000 capital.	{"amount":1000,"instanceNumber":4}	2026-03-22 03:36:46.609719
30	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 12:15:54.01854
31	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 12:15:54.866408
32	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 13:38:39.628899
33	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 13:38:40.981561
34	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 13:39:37.024337
35	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 13:39:41.329561
36	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 14:49:39.777402
37	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 14:50:33.159315
38	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 15:25:51.226744
39	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 15:25:53.584417
40	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 15:25:57.467912
41	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 15:26:03.924534
42	20	9	created	New instance #5 created for NovaGrid X with $100 capital.	{"amount":100,"instanceNumber":5}	2026-03-22 15:26:37.825333
43	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 16:06:07.814565
44	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 16:15:37.511088
45	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 16:15:38.283965
46	20	9	paused	Instance #5 paused by user.	\N	2026-03-22 16:15:39.874862
47	20	9	resumed	Instance #5 resumed by user.	\N	2026-03-22 16:15:42.275617
48	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 16:15:42.964341
49	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 16:15:44.487586
50	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 16:15:46.571401
51	20	9	paused	Instance #5 paused by user.	\N	2026-03-22 16:18:25.595872
52	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 16:25:08.784087
53	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 16:25:10.287459
54	19	9	paused	Instance #4 paused by user.	\N	2026-03-22 16:25:13.938239
55	19	9	resumed	Instance #4 resumed by user.	\N	2026-03-22 16:25:24.541945
56	20	9	resumed	Instance #5 resumed by user.	\N	2026-03-22 16:25:25.500309
57	21	9	created	Instance #1 created for Alpha Scalper with $1,000 capital.	{"capitalAmount":1000,"source":"admin_approval"}	2026-03-22 16:28:44.626026
58	21	9	paused	Instance #1 paused by user.	\N	2026-03-22 16:29:01.28765
59	21	9	resumed	Instance #1 resumed by user.	\N	2026-03-22 16:29:04.169558
60	21	9	closed	Instance #1 closed. $994.01 returned to balance.	{"returnValue":994.01,"newBalance":11088.87}	2026-03-22 16:29:15.355455
61	22	9	created	New instance #2 created for Alpha Scalper with $1,000 capital.	{"amount":1000,"instanceNumber":2}	2026-03-22 16:29:55.836169
62	23	9	created	Instance #1 created for Momentum Pro with $500 capital.	{"capitalAmount":500,"source":"admin_approval"}	2026-03-22 16:32:53.188518
63	24	9	created	Instance #1 created for Grid Master with $500 capital.	{"capitalAmount":500,"source":"admin_approval"}	2026-03-22 16:33:22.347209
64	20	9	paused	Instance #5 paused by user.	\N	2026-03-22 16:44:12.726065
65	20	9	resumed	Instance #5 resumed by user.	\N	2026-03-22 16:44:15.414291
\.


--
-- Data for Name: bot_instances; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bot_instances (id, user_id, group_id, instance_number, bot_name, bot_strategy_id, pair, strategy_type, risk_level, description, invested_amount, locked_capital, current_value, profit, profit_pct, realized_pnl, unrealized_pnl, win_rate, total_trades, open_positions, closed_positions, best_trade, worst_trade, status, admin_note, entry_date, last_activity, started_at, paused_at, closed_at, last_execution_at, created_at, updated_at) FROM stdin;
15	6	u6-b5	1	TitanFlow	5	BTC/USDT	Multi-timeframe trend engine	Medium	Multi-timeframe BTC trend engine that synchronizes signals across daily, 4H, and 1H charts. Built for sustained trend riding with intelligent position scaling.	3500.00	0.00	3673.30	173.30	4.46	173.30	0.00	71	0	0	-4	\N	\N	Closed	\N	2026-03-21	2026-03-21	2026-02-19 19:58:45.809568	\N	2026-03-21 20:11:24.655	2026-03-21 20:11:07.282	2026-03-21 18:41:46.641673	2026-03-22 01:20:53.312447
13	6	u6-b1	1	Alpha Scalper	1	BTC/USDT	Scalping	Medium	Ultra-fast BTC scalper exploiting micro price movements. Runs 24/7 with tight stop-losses and dynamic position sizing.	2000.00	0.00	2000.03	0.03	0.00	0.03	0.00	72	0	0	-2	\N	\N	Closed	\N	2026-03-21	2026-03-21	2026-02-04 19:58:45.776188	\N	2026-03-21 21:24:29.999	2026-03-21 21:24:24.04	2026-03-21 18:09:10.347668	2026-03-22 01:20:53.312447
16	9	u9-b6	1	NovaGrid X	6	ETH/USDT	Adaptive smart grid	Low	ETH adaptive smart grid that automatically adjusts grid spacing based on market volatility. Ideal for range-bound markets with low-risk profile.	1000.00	0.00	993.69	-6.31	0.00	-6.31	0.00	64	0	0	-2	\N	\N	Closed	\N	2026-03-21	2026-03-22	2026-03-21 21:34:59.211	2026-03-22 01:32:47.877	2026-03-22 01:32:57.223	2026-03-22 01:32:41.264	2026-03-21 21:34:59.211769	2026-03-22 01:32:57.223
18	9	u9-b6	3	NovaGrid X	6	ETH/USDT	Adaptive smart grid	Low	ETH adaptive smart grid that automatically adjusts grid spacing based on market volatility. Ideal for range-bound markets with low-risk profile.	100.00	0.00	100.62	0.62	0.00	0.62	0.00	64	0	0	-1	\N	\N	Closed	\N	2026-03-22	2026-03-22	2026-03-22 02:00:45.087	\N	2026-03-22 03:30:08.278	2026-03-22 03:30:08.246	2026-03-22 02:00:45.088405	2026-03-22 03:30:08.278
17	9	u9-b6	2	NovaGrid X	6	ETH/USDT	Adaptive smart grid	Low	ETH adaptive smart grid that automatically adjusts grid spacing based on market volatility. Ideal for range-bound markets with low-risk profile.	100.00	0.00	100.55	0.55	0.00	0.55	0.00	64	0	0	-1	\N	\N	Closed	\N	2026-03-22	2026-03-22	2026-03-22 01:37:36.709	\N	2026-03-22 02:01:45.529	2026-03-22 02:01:45.515	2026-03-22 01:37:36.709905	2026-03-22 02:01:45.529
24	9	u9-b3	1	Grid Master	3	BNB/USDT	Grid trading	Low	Places buy/sell orders at regular price intervals on BNB. Performs best in sideways, low-volatility markets.	500.00	0.00	503.50	0.00	0.00	0.00	3.50	61	0	1	-1	\N	\N	Active	\N	2026-03-22	2026-03-22	2026-03-22 16:33:22.342	\N	\N	2026-03-22 17:15:32.912	2026-03-22 16:33:22.342807	2026-03-22 17:15:32.912
19	9	u9-b6	4	NovaGrid X	6	ETH/USDT	Adaptive smart grid	Low	ETH adaptive smart grid that automatically adjusts grid spacing based on market volatility. Ideal for range-bound markets with low-risk profile.	1000.00	0.00	1000.86	0.00	0.00	0.00	0.86	64	0	2	-2	\N	\N	Active	\N	2026-03-22	2026-03-22	2026-03-22 03:36:46.573	\N	\N	2026-03-22 17:15:32.912	2026-03-22 03:36:46.574222	2026-03-22 17:15:32.912
21	9	u9-b1	1	Alpha Scalper	1	BTC/USDT	Scalping	Medium	Ultra-fast BTC scalper exploiting micro price movements. Runs 24/7 with tight stop-losses and dynamic position sizing.	1000.00	0.00	994.01	-5.99	0.00	-5.99	0.00	72	0	0	-2	\N	\N	Closed	\N	2026-03-22	2026-03-22	2026-03-22 16:28:44.622	\N	2026-03-22 16:29:15.352	2026-03-22 16:29:15.326	2026-03-22 16:28:44.622555	2026-03-22 16:29:15.352
23	9	u9-b2	1	Momentum Pro	2	ETH/USDT	Trend following	Low	ETH trend-follower using RSI + volume confirmation. Lower trade frequency, higher per-trade accuracy.	500.00	0.00	502.23	0.00	0.00	0.00	2.23	65	0	2	-2	\N	\N	Active	\N	2026-03-22	2026-03-22	2026-03-22 16:32:53.184	\N	\N	2026-03-22 17:15:32.913	2026-03-22 16:32:53.185479	2026-03-22 17:15:32.913
22	9	u9-b1	2	Alpha Scalper	1	BTC/USDT	Scalping	Medium	Ultra-fast BTC scalper exploiting micro price movements. Runs 24/7 with tight stop-losses and dynamic position sizing.	1000.00	0.00	1007.90	0.00	0.00	0.00	7.90	72	0	4	-4	\N	\N	Active	\N	2026-03-22	2026-03-22	2026-03-22 16:29:55.83	\N	\N	2026-03-22 17:15:32.913	2026-03-22 16:29:55.830542	2026-03-22 17:15:32.913
20	9	u9-b6	5	NovaGrid X	6	ETH/USDT	Adaptive smart grid	Low	ETH adaptive smart grid that automatically adjusts grid spacing based on market volatility. Ideal for range-bound markets with low-risk profile.	100.00	0.00	99.56	0.00	0.00	0.00	-0.44	64	0	1	-1	\N	\N	Active	\N	2026-03-22	2026-03-22	2026-03-22 15:26:37.818	\N	\N	2026-03-22 17:15:32.914	2026-03-22 15:26:37.818951	2026-03-22 17:15:32.914
\.


--
-- Data for Name: bot_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bot_requests (id, user_id, bot_name, request_type, capital_amount, status, admin_note, assigned_date, created_at, updated_at) FROM stdin;
8	6	Alpha Scalper	access	\N	Rejected		\N	2026-03-21 16:28:55.137421	2026-03-21 16:31:58.754
9	6	Alpha Scalper	access	\N	Approved	\N	2026-03-21	2026-03-21 16:32:37.876115	2026-03-21 16:33:52.211
11	6	Alpha Scalper	access	\N	Approved	\N	2026-03-21	2026-03-21 16:48:03.317629	2026-03-21 16:49:04.168
12	6	Alpha Scalper	access	\N	Rejected	\N	\N	2026-03-21 16:51:58.613132	2026-03-21 17:18:40.563
14	6	Momentum Pro	access	\N	Approved	\N	2026-03-21	2026-03-21 17:17:10.690836	2026-03-21 17:20:45.435
16	6	Grid Master	access	\N	Rejected	\N	\N	2026-03-21 17:42:48.604696	2026-03-21 17:43:48.691
17	6	Alpha Scalper	access	\N	Approved	\N	2026-03-21	2026-03-21 17:59:13.054726	2026-03-21 17:59:40.187
18	6	Alpha Scalper	access	\N	Approved	\N	2026-03-21	2026-03-21 18:09:02.807313	2026-03-21 18:09:10.342
20	6	TitanFlow	access	\N	Approved	\N	2026-03-21	2026-03-21 18:40:20.827973	2026-03-21 18:41:46.636
21	9	NovaGrid X	access	1000.00	Approved	\N	2026-03-21	2026-03-21 21:33:37.753497	2026-03-21 21:34:59.207
22	9	Alpha Scalper	access	1000.00	Approved	\N	2026-03-22	2026-03-22 16:28:36.747824	2026-03-22 16:28:44.616
23	9	Momentum Pro	access	500.00	Approved	\N	2026-03-22	2026-03-22 16:30:25.602203	2026-03-22 16:32:53.179
24	9	Grid Master	access	500.00	Approved	\N	2026-03-22	2026-03-22 16:33:08.477863	2026-03-22 16:33:22.336
25	9	VoltaEdge	access	1500.00	AwaitingPayment	\N	\N	2026-03-22 16:37:23.183	2026-03-22 16:37:42.82
\.


--
-- Data for Name: bots; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bots (id, name, pair, strategy, risk, price, win_rate, avg_monthly_return, min_deposit, description, category, vip_only, active) FROM stdin;
1	Alpha Scalper	BTC/USDT	Scalping	Medium	149.00	72	+8.2%	1000.00	Ultra-fast BTC scalper exploiting micro price movements. Runs 24/7 with tight stop-losses and dynamic position sizing.	Scalping	f	t
2	Momentum Pro	ETH/USDT	Trend following	Low	99.00	65	+5.1%	500.00	ETH trend-follower using RSI + volume confirmation. Lower trade frequency, higher per-trade accuracy.	Trend	f	t
3	Grid Master	BNB/USDT	Grid trading	Low	79.00	61	+3.8%	500.00	Places buy/sell orders at regular price intervals on BNB. Performs best in sideways, low-volatility markets.	Grid	f	t
4	VoltaEdge	SOL/USDT	Momentum breakout	Medium	119.00	67	+6.9%	1500.00	High-speed SOL momentum breakout bot capturing explosive moves. Combines volume surge detection with breakout confirmation for precise entries.	General	f	t
5	TitanFlow	BTC/USDT	Multi-timeframe trend engine	Medium	149.00	71	+8.7%	2500.00	Multi-timeframe BTC trend engine that synchronizes signals across daily, 4H, and 1H charts. Built for sustained trend riding with intelligent position scaling.	General	f	t
6	NovaGrid X	ETH/USDT	Adaptive smart grid	Low	89.00	64	+5.4%	1000.00	ETH adaptive smart grid that automatically adjusts grid spacing based on market volatility. Ideal for range-bound markets with low-risk profile.	General	f	t
\.


--
-- Data for Name: deletion_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.deletion_requests (id, user_id, reason, status, admin_note, created_at, updated_at) FROM stdin;
1	6	ujkjkjkjkjkk	Rejected		2026-03-21 17:01:45.917708	2026-03-21 17:18:11.327
2	5	i no longe use this	Approved		2026-03-21 18:01:23.175652	2026-03-21 18:02:13.279
3	5	i no longer use this plateforme	Approved	Ok.	2026-03-21 18:36:32.561085	2026-03-21 18:37:16.886
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, user_id, message, type, read, created_at) FROM stdin;
55	5	YOU ARE BANNED FROM TRADEO !	error	t	2026-03-21 18:06:28.455185
62	5	Your bot request for VoltaEdge has been approved. Payment instructions will be sent shortly. Payment instructions will be sent via email.	info	t	2026-03-21 18:31:59.675056
73	6	$5000.00 has been debited from your account by admin.	info	t	2026-03-21 21:23:51.149845
36	6	Bot access request submitted: Momentum Pro is under review by our team.	info	t	2026-03-21 17:17:10.720694
37	6	Your account deletion request has been rejected. Your account remains active.	info	t	2026-03-21 17:18:11.331493
38	6	Bot access rejected: Alpha Scalper.	error	t	2026-03-21 17:18:40.567343
39	6	Bot access approved: Momentum Pro is now active on your account.	success	t	2026-03-21 17:20:45.442748
40	6	Payment instructions available for Momentum Pro — $99/mo. Please complete payment to activate.	info	t	2026-03-21 17:20:48.309336
41	6	Payment received for Momentum Pro. Your bot will be activated shortly.	success	t	2026-03-21 17:20:50.244319
16	6	Bot access request submitted: Alpha Scalper is under review by our team.	info	t	2026-03-21 16:28:55.141068
17	6	Bot access rejected: Alpha Scalper.	error	t	2026-03-21 16:31:58.787447
18	6	Bot access request submitted: Alpha Scalper is under review by our team.	info	t	2026-03-21 16:32:37.880385
20	6	Bot access approved: Alpha Scalper is now active.	success	t	2026-03-21 16:33:52.371179
21	6	Payment instructions available for Alpha Scalper — $149/mo. Please complete payment to activate.	info	t	2026-03-21 16:33:59.448248
22	6	Payment received for Alpha Scalper. Your bot will be activated shortly.	success	t	2026-03-21 16:34:32.812683
45	6	Bot access rejected: Grid Master.	error	t	2026-03-21 17:43:48.725843
76	6	Withdrawal WD-44C4 status updated to Approved.	success	t	2026-03-21 21:26:50.752291
77	6	Withdrawal WD-44C4 of $700.00 in BTC sent to your wallet.	success	t	2026-03-21 21:26:51.570149
63	5	Payment confirmed! VoltaEdge is now active on your account. Payment confirmed. Bot is now live.	success	t	2026-03-21 18:32:10.725804
53	5	Your account deletion request has been approved. Your account will be permanently removed.	warning	t	2026-03-21 18:02:13.283925
54	5	HI LEO LEWOOD !	warning	t	2026-03-21 18:05:01.101598
70	6	TitanFlow #1 closed. $3,517.30 returned to your balance.	info	t	2026-03-21 20:09:18.791666
25	6	Bot access request submitted: Alpha Scalper is under review by our team.	info	t	2026-03-21 16:48:03.348107
26	6	Bot access approved: Alpha Scalper is now active on your account.	success	t	2026-03-21 16:49:04.178979
27	6	Payment instructions available for Alpha Scalper — $149/mo. Please complete payment to activate.	info	t	2026-03-21 16:49:13.229813
28	6	Payment received for Alpha Scalper. Your bot will be activated shortly.	success	t	2026-03-21 16:50:56.38455
29	6	Bot access request submitted: Alpha Scalper is under review by our team.	info	t	2026-03-21 16:51:58.616734
58	6	Bot access request submitted: Alpha Scalper is under review by our team.	info	t	2026-03-21 18:09:02.818167
74	6	Alpha Scalper #1 closed. $2,000.03 returned to your balance.	info	t	2026-03-21 21:24:30.005739
75	6	Withdrawal WD-44C4 of $700.00 in BTC submitted. Funds locked pending review.	info	t	2026-03-21 21:25:46.785876
30	6	Withdrawal WD-1584 of $500 in BTC submitted. Processing may take 24–48h.	info	t	2026-03-21 17:01:02.176932
60	6	Payment instructions available for Alpha Scalper — $149/mo. Please complete payment to activate.	info	t	2026-03-21 18:09:11.930883
64	6	Bot access request submitted: TitanFlow is under review by our team.	info	t	2026-03-21 18:40:20.857732
66	6	Payment instructions available for TitanFlow — $149/mo. Please complete payment to activate.	info	t	2026-03-21 18:40:51.936363
68	6	Your Alpha Scalper instance #1 has been paused by admin.	info	t	2026-03-21 20:03:23.076426
65	6	Your bot request for TitanFlow has been approved. Payment instructions will be sent shortly.	info	t	2026-03-21 18:40:33.873695
67	6	Payment confirmed! TitanFlow is now active on your account.	success	t	2026-03-21 18:41:46.64437
44	6	Bot access request submitted: Grid Master is under review by our team.	info	t	2026-03-21 17:42:48.615758
46	6	Momentum Pro #1 closed. $0.00 returned to your balance.	info	t	2026-03-21 17:58:42.701319
47	6	Alpha Scalper #1 closed. $0.00 returned to your balance.	info	t	2026-03-21 17:58:44.614842
48	6	Bot access request submitted: Alpha Scalper is under review by our team.	info	t	2026-03-21 17:59:13.057563
49	6	Bot access approved: Alpha Scalper is now active on your account.	success	t	2026-03-21 17:59:40.224093
50	6	Payment instructions available for Alpha Scalper — $149/mo. Please complete payment to activate.	info	t	2026-03-21 17:59:42.010594
51	6	Payment received for Alpha Scalper. Your bot will be activated shortly.	success	t	2026-03-21 17:59:43.38356
52	6	Alpha Scalper #1 closed. $0.00 returned to your balance.	info	t	2026-03-21 18:00:05.705166
56	6	Withdrawal WD-1584 status updated to Approved.	success	t	2026-03-21 18:07:45.01337
57	6	Withdrawal WD-1584 of $500 in BTC sent to your wallet.	success	t	2026-03-21 18:08:03.166841
59	6	Bot access approved: Alpha Scalper is now active on your account.	success	t	2026-03-21 18:09:10.350997
61	6	Payment request for Alpha Scalper has been cancelled.	info	t	2026-03-21 18:09:32.030015
69	6	Your Alpha Scalper instance #1 has been resumed by admin.	info	t	2026-03-21 20:03:26.063348
71	6	Your TitanFlow instance #1 has been resumed by admin.	info	t	2026-03-21 20:10:25.679052
72	6	TitanFlow #1 closed. $3,673.30 returned to your balance.	info	t	2026-03-21 20:11:24.660336
85	9	New instance #3 created for NovaGrid X with $100.00 capital.	success	t	2026-03-22 02:00:45.104132
80	9	Your bot request for NovaGrid X has been approved. Payment instructions will be sent shortly.	info	t	2026-03-21 21:34:08.985279
78	9	$1000.00 has been credited to your account by admin.	success	t	2026-03-21 21:32:34.041012
81	9	Payment instructions available for NovaGrid X — $89/mo. Please complete payment to activate.	info	t	2026-03-21 21:34:13.603742
79	9	Bot access request submitted: NovaGrid X is under review by our team.	info	t	2026-03-21 21:33:37.763691
83	9	NovaGrid X #1 closed. $993.69 returned to your balance.	info	t	2026-03-22 01:32:57.237979
95	9	NovaGrid X #3 closed. $100.62 returned to your balance.	info	t	2026-03-22 03:30:08.298604
82	9	Payment confirmed for NovaGrid X! Your bot is now active on your account.	success	t	2026-03-21 21:34:59.227456
84	9	New instance #2 created for NovaGrid X with $100.00 capital.	success	t	2026-03-22 01:37:36.73898
86	9	NovaGrid X #2 closed. $100.55 returned to your balance.	info	t	2026-03-22 02:01:45.534625
87	9	Withdrawal WD-4548 of $200.00 in BTC submitted. Funds locked pending review.	info	t	2026-03-22 02:05:59.150943
88	9	Withdrawal WD-4548 of $200.00 rejected. Funds returned to your available balance. 	error	t	2026-03-22 02:09:24.327484
89	9	Withdrawal WD-842F of $500.00 in BTC submitted. Funds locked pending review.	info	t	2026-03-22 02:09:52.606389
90	9	Withdrawal WD-842F status updated to Approved.	success	t	2026-03-22 02:10:36.476124
91	9	Withdrawal WD-842F of $500.00 in BTC sent to your wallet.	success	t	2026-03-22 02:10:51.662745
92	9	Your NovaGrid X instance #3 has been locked by admin.	info	t	2026-03-22 02:11:51.778692
93	9	Your NovaGrid X instance #3 has been resumed by admin.	info	t	2026-03-22 02:16:22.344675
94	9	Withdrawal WD-C232 of $300.00 in BTC submitted. Funds locked pending review.	info	t	2026-03-22 03:18:25.952431
96	9	New instance #4 created for NovaGrid X with $1,000.00 capital.	success	t	2026-03-22 03:36:46.612831
97	9	New instance #5 created for NovaGrid X with $100.00 capital.	success	t	2026-03-22 15:26:37.8281
98	9	Withdrawal WD-C232 status updated to Approved.	success	t	2026-03-22 16:26:20.644935
99	9	Withdrawal WD-C232 of $300.00 in BTC sent to your wallet.	success	t	2026-03-22 16:26:24.970579
100	9	$10000.00 has been credited to your account by admin.	success	t	2026-03-22 16:28:12.522351
101	9	Bot access request submitted: Alpha Scalper is under review by our team.	info	t	2026-03-22 16:28:36.752023
102	9	Your bot request for Alpha Scalper has been approved. Payment instructions will be sent shortly.	info	t	2026-03-22 16:28:43.197972
103	9	Payment confirmed! Alpha Scalper is now active on your account.	success	t	2026-03-22 16:28:44.632852
104	9	Alpha Scalper #1 closed. $994.01 returned to your balance.	info	t	2026-03-22 16:29:15.358021
105	9	New instance #2 created for Alpha Scalper with $1,000.00 capital.	success	t	2026-03-22 16:29:55.839404
106	9	Bot access request submitted: Momentum Pro is under review by our team.	info	t	2026-03-22 16:30:25.605228
107	9	Your bot request for Momentum Pro has been approved. Payment instructions will be sent shortly.	info	t	2026-03-22 16:30:29.862888
108	9	Payment instructions available for Momentum Pro — $99/mo. Please complete payment to activate.	info	t	2026-03-22 16:30:32.348582
109	9	Payment confirmed! Momentum Pro is now active on your account.	success	t	2026-03-22 16:32:53.195426
110	9	Bot access request submitted: Grid Master is under review by our team.	info	t	2026-03-22 16:33:08.523288
111	9	Your bot request for Grid Master has been approved. Payment instructions will be sent shortly.	info	t	2026-03-22 16:33:18.17
112	9	Payment confirmed! Grid Master is now active on your account.	success	t	2026-03-22 16:33:22.353648
113	9	Bot access request submitted: VoltaEdge is under review by our team.	info	t	2026-03-22 16:37:23.21348
114	9	Your bot request for VoltaEdge has been approved. Payment instructions will be sent shortly.	info	t	2026-03-22 16:37:42.824727
115	9	Payment instructions available for VoltaEdge — $119/mo. Please complete payment to activate.	info	t	2026-03-22 16:37:45.280435
\.


--
-- Data for Name: password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.password_reset_tokens (id, user_id, token, expires_at, used_at, created_at) FROM stdin;
1	1	79654023f3b03fcd5a82b9648d7d5f98cf5b84fd4f79b593fce1acae887660b1	2026-03-19 13:03:58.308	\N	2026-03-19 12:03:58.308686
2	5	36331a506b8efed1d558a4bc1bd25bc1e5178a22f238c80f3e94d3515ff898a0	2026-03-19 23:11:48.29	\N	2026-03-19 22:11:48.291177
3	6	09118eeb7c845dfffb10fc5f3ff00e45b5e8b7f1dd7a44c94541cb23493ac592	2026-03-21 21:07:41.931	\N	2026-03-21 20:07:41.93129
4	9	75884cd070316c24802bf8a35c21d94826561eb2bdf9ae9d4a3d62d336433b17	2026-03-22 13:42:34.441	\N	2026-03-22 12:42:34.441661
\.


--
-- Data for Name: payment_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment_requests (id, bot_request_id, user_id, bot_name, monthly_price, status, admin_note, expiry_date, created_at, updated_at) FROM stdin;
PAY-3710A7	9	6	Alpha Scalper	149.00	PaymentReceived	\N	2026-03-28	2026-03-21 16:33:59.444609	2026-03-21 16:34:32.779
PAY-4AD1CE	11	6	Alpha Scalper	149.00	PaymentReceived	\N	2026-03-28	2026-03-21 16:49:13.19795	2026-03-21 16:50:56.38
PAY-275E50	14	6	Momentum Pro	99.00	PaymentReceived	\N	2026-03-28	2026-03-21 17:20:48.306135	2026-03-21 17:20:50.239
PAY-F973A6	17	6	Alpha Scalper	149.00	PaymentReceived	\N	2026-03-28	2026-03-21 17:59:42.007362	2026-03-21 17:59:43.38
PAY-FABCE2	18	6	Alpha Scalper	149.00	Cancelled	\N	2026-03-28	2026-03-21 18:09:11.927333	2026-03-21 18:09:32.026
PAY-A3BEB5	20	6	TitanFlow	149.00	AwaitingPayment	\N	2026-03-28	2026-03-21 18:40:51.932577	2026-03-21 18:40:51.932577
PAY-2E25B8	21	9	NovaGrid X	89.00	PaymentReceived	\N	2026-03-28	2026-03-21 21:34:13.600538	2026-03-21 21:34:59.203
PAY-10FDA4	23	9	Momentum Pro	99.00	AwaitingPayment	\N	2026-03-29	2026-03-22 16:30:32.344605	2026-03-22 16:30:32.344605
PAY-F46664	25	9	VoltaEdge	119.00	AwaitingPayment	\N	2026-03-29	2026-03-22 16:37:45.27686	2026-03-22 16:37:45.27686
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sessions (id, user_id, session_token, expires_at, created_at) FROM stdin;
1	1	a2eccbb30fbd531fcc7dcf5e5a3528388d84679424e88af92e2e1564dfb014a5	2026-04-18 11:52:47.215	2026-03-19 11:52:47.216812
2	1	ff8d37cb3b680a36ab7cafc22387f8cb73525c9de192bb4088882282ddb5042e	2026-04-18 11:52:50.914	2026-03-19 11:52:50.914986
5	1	c2f1059af41304276006f3e3b666db15aaa3b03539abab85c0021186535158a9	2026-04-18 12:01:57.499	2026-03-19 12:01:57.500229
6	1	f3401c4747e0f607daa67e0317e132e35fa958a60b481f05ee2bbf072ff46bdd	2026-04-18 12:01:57.938	2026-03-19 12:01:57.938528
7	1	06dce1f5f48cb523d8526aa3a1baec787abf873aaed602d954aaebaa95283776	2026-04-18 12:03:56.949	2026-03-19 12:03:56.950983
8	1	b25cc5aae8fe76c6cc81117a8d674546c5e254995e95c9f0706482a1b1465ec6	2026-04-18 12:03:57.354	2026-03-19 12:03:57.355572
17	1	8f11923f6dd94a88a651b2cb010a6e734c6ca513a048a3c39bbe1ffbc7389406	2026-04-20 16:20:14.176	2026-03-21 16:20:14.177659
25	1	b534d72fd70c4acb2e7dfcf90ec0bba43d3ec55876ed1fa75b24af589f38ed5e	2026-04-20 16:44:23.951	2026-03-21 16:44:23.952964
26	1	7f87c0a3eb23bf0e87c2db6e72eba59422d305646c8835786951a36e0cd0b8fe	2026-04-20 16:44:30.752	2026-03-21 16:44:30.752922
27	1	203070f1d357911b0ad76f0e3970ec742058161ad51ac1156ed247ec177f91f9	2026-04-20 16:44:38.354	2026-03-21 16:44:38.354805
35	1	d6fbbd7b7eb1064ac699dd92a0fc125308817f3be558c8a3140247ec7c5db128	2026-04-20 17:13:33.356	2026-03-21 17:13:33.358129
54	6	082b5a18a31ca168fadc10d1e9a71850d518c92fc4b140a2d690e763f3c37ece	2026-04-20 18:07:30.335	2026-03-21 18:07:30.335596
55	1	3741c2e1d051c6d513986d3a6797885899f05a15788c4e175a260cd74b5ed3a0	2026-04-20 18:31:20.562	2026-03-21 18:31:20.56403
56	1	5c26939ab597058fd3dd1a0aa2f48192603fcda4809710f6f3c5457e95b8de09	2026-04-20 18:31:41.868	2026-03-21 18:31:41.869843
57	1	360e155e8968dce325f6c94a1d49fdf3280b9de61a75e48208416701fb8cd7e3	2026-04-20 18:31:59.534	2026-03-21 18:31:59.535463
58	1	41c75d0dbf7d8d337c54b804cf3de8330be1ddf81e61242c4587cf7e3cdb463b	2026-04-20 18:32:10.658	2026-03-21 18:32:10.659359
61	1	e95b9cbbeebfee3ab29102de40565a8965ef0cd9e8fdccc7d6e7f9b302a9f2d5	2026-04-20 18:37:02.468	2026-03-21 18:37:02.468821
63	1	91d3238f2b915da9c70f16112468ffc0224f1fddc61a1c18d143846fee4db2b1	2026-04-20 19:47:08.204	2026-03-21 19:47:08.205622
64	1	df7052e71afd587fff0131e58bc0690246a45d88217d146d139533a8750fff96	2026-04-20 19:58:21.358	2026-03-21 19:58:21.35876
65	9	e99b12f0657d38dda6ab21f61400f7ae3081e97c33092694c85b517dc985c522	2026-04-20 21:28:57.168	2026-03-21 21:28:57.16887
67	1	ef855b94fea8d00da11aa5c8ce06d369b72e15b3a6205b773a738ab100165785	2026-04-21 01:23:29.631	2026-03-22 01:23:29.632026
68	1	a19b47b592462ca26da362ee659f95317c78270287723b1a9d2959b0139d65f7	2026-04-21 01:23:38.641	2026-03-22 01:23:38.64217
69	1	993bf41c7a5bfd18660b57603aac717222918aa0debe4c24a559c0adddc0cc8f	2026-04-21 01:23:45.535	2026-03-22 01:23:45.536053
70	6	af359f81ef400bf427e8f1209d4220c7546634290da29bdf5cf8e724ac0c1591	2026-04-21 01:24:26.323	2026-03-22 01:24:26.324354
72	6	01f2877a2e0558cbb9ecb009b95dee2f5a6aa358dc88552bba9991743fbca3cc	2026-04-21 01:53:04.379	2026-03-22 01:53:04.380292
73	6	22b818a0c61c833b6e26dc61d502c309e7b901b15282446a44c41c14b15d104c	2026-04-21 01:53:09.222	2026-03-22 01:53:09.222695
74	6	8e552497cb9162f7bf7cbb79573ae414ce7807dd47edfa9940b6ec6df36a0f81	2026-04-21 01:53:15.074	2026-03-22 01:53:15.075565
75	1	5eb26f3f050ae2818d2d764f369fa00b576a415e17344fee9c84f5a11cc2f20c	2026-04-21 02:08:09.14	2026-03-22 02:08:09.140529
76	6	c90952987ff9f40f4848f973b186e038c1299f7d94447f0e3b8a5f889ead361a	2026-04-21 03:23:26.272	2026-03-22 03:23:26.272945
77	6	b73b96915783d807032476f7fdd12f726a781f672b8aa13f96b69947c05894a6	2026-04-21 03:23:45.995	2026-03-22 03:23:45.99669
79	1	77731290808dadd42d37f48ec5f76acf85357a816fb1b730d88990680ce22215	2026-04-21 04:02:31.799	2026-03-22 04:02:31.800357
80	9	1195120579fda3d371b8d2a5fda482e7719ba37621ba93ae98f80377a46cb55d	2026-04-21 04:07:29.684	2026-03-22 04:07:29.684354
83	1	bc2fa322e4548565e23c38c6776563d13177482fc22c89aa2475185a3aba8a64	2026-04-21 12:21:38.72	2026-03-22 12:21:38.720589
89	9	bcd82101b93b1ce90fa2ea59d023f5155f989e69e90d1df891d5acb0ddebf164	2026-04-21 16:25:02.678	2026-03-22 16:25:02.679309
90	1	de2f7ced076329a72b1dfba23ef0e1116499478434bf19ac104619e3785735d0	2026-04-21 16:25:58.594	2026-03-22 16:25:58.594517
91	9	1da637d32e3ae81a629f5378a4c0b4633a24228478cc3e9cf63cc91f1a679e07	2026-04-21 16:34:43.361	2026-03-22 16:34:43.361426
\.


--
-- Data for Name: transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.transactions (id, user_id, bot, pair, type, amount, pnl, created_at) FROM stdin;
\.


--
-- Data for Name: user_bot_access; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_bot_access (id, user_id, bot_name, bot_strategy_id, status, granted_at, granted_by_admin_id, last_payment_at, notes, created_at, updated_at) FROM stdin;
1	6	Alpha Scalper	1	active	2026-03-21 16:33:52.211	\N	2026-03-21 16:33:52.211	\N	2026-03-21 19:42:54.650459	2026-03-21 19:42:54.650459
2	6	Momentum Pro	2	active	2026-03-21 17:20:45.435	\N	2026-03-21 17:20:45.435	\N	2026-03-21 19:42:54.650459	2026-03-21 19:42:54.650459
3	6	TitanFlow	5	active	2026-03-21 18:41:46.636	\N	2026-03-21 18:41:46.636	\N	2026-03-21 19:42:54.650459	2026-03-21 19:42:54.650459
4	9	NovaGrid X	6	active	2026-03-21 21:34:59.224	1	2026-03-21 21:34:59.224	\N	2026-03-21 21:34:59.224716	2026-03-21 21:34:59.224716
5	9	Alpha Scalper	1	active	2026-03-22 16:28:44.629	1	2026-03-22 16:28:44.629	\N	2026-03-22 16:28:44.629456	2026-03-22 16:28:44.629456
6	9	Momentum Pro	2	active	2026-03-22 16:32:53.192	1	2026-03-22 16:32:53.192	\N	2026-03-22 16:32:53.192485	2026-03-22 16:32:53.192485
7	9	Grid Master	3	active	2026-03-22 16:33:22.35	1	2026-03-22 16:33:22.35	\N	2026-03-22 16:33:22.350446	2026-03-22 16:33:22.350446
\.


--
-- Data for Name: user_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_profiles (id, user_id, balance, locked_balance, access_level, status, created_at, updated_at) FROM stdin;
1	1	0.00	0.00	Admin	Active	2026-03-21 16:13:42.818961	2026-03-21 16:13:42.818961
5	6	1300.03	0.00	Standard	Active	2026-03-21 21:04:41.851986	2026-03-21 21:26:51.563
6	5	0.00	0.00	Standard	Active	2026-03-21 21:04:41.851986	2026-03-21 21:32:01.025
8	10	0.00	0.00	Standard	Active	2026-03-22 12:43:51.939878	2026-03-22 12:43:51.939878
7	9	10088.87	0.00	Standard	Active	2026-03-21 21:28:57.329108	2026-03-22 16:29:55.833
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, display_name, password_hash, role, email_verified, status, closed_note, created_at, updated_at) FROM stdin;
1	admin@tradeo.io	Admin	$2b$12$zaaEj1tHn6tDBCpVnAl/buJJ1qzoqvwkmQoRE6PTpHZF/8OEYg.lq	admin	f	active	\N	2026-03-19 11:52:19.873829	2026-03-19 11:52:19.873829
5	deadstockyt9@gmail.com__CLOSED__1774118236890	Leo Lewood	$2b$12$opGh7ykeM8c6DPiDFtOYCebx.xt5KLxX1Jv9dKp0CrCCk55/nljs.	user	f	closed	Ok.	2026-03-19 12:11:43.678332	2026-03-21 18:37:16.89
9	deadstockyt9@gmail.com	Leo Lokwood	$2b$12$aaOa9s/60QFXwXpkZZ43Du4XHQ6iPl4FnYfmc7WwXCMSbkhRAl2hi	user	f	active	\N	2026-03-21 21:28:57.165423	2026-03-21 21:28:57.165423
6	multigaming096@gmail.com	Martinez Loslos	$2b$12$FSY2eXDIsHfURdzu/2L9wOvp7Sk3.FJLTQ4C3p4UozsSYXGW9C3CW	user	f	active	\N	2026-03-21 16:27:58.554709	2026-03-21 16:27:58.554709
10	manusprime100@gmail.com	Yanis Jacket	$2b$12$DghdKIQMTT07VyGijxFxe.AU0j1pr33xOsEIXMB5X6oK6EG1uMpFy	user	f	active	\N	2026-03-22 12:43:51.770309	2026-03-22 12:43:51.770309
\.


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallet_transactions (id, user_id, type, direction, amount, balance_before_available, balance_after_available, balance_before_locked, balance_after_locked, reference_type, reference_id, description, created_by_admin_id, created_at) FROM stdin;
1	6	admin_debit	debit	5000.00	5000.00	0.00	500.00	500.00	admin_action	1	Admin debit of $5000.00 by admin@tradeo.io	1	2026-03-21 21:23:51.136309
2	6	withdrawal_requested	lock	700.00	2000.03	1300.03	500.00	1200.00	withdrawal_request	WD-44C4	Withdrawal request WD-44C4 — $700.00 BTC pending review	\N	2026-03-21 21:25:46.783392
3	6	withdrawal_approved	debit	700.00	1300.03	1300.03	1200.00	500.00	withdrawal_request	WD-44C4	Withdrawal WD-44C4 finalized — $700.00 sent via BTC	1	2026-03-21 21:26:50.749169
4	6	withdrawal_approved	debit	500.00	1300.03	1300.03	500.00	0.00	withdrawal_request	WD-44C4	Withdrawal WD-44C4 finalized — $700.00 sent via BTC	1	2026-03-21 21:26:51.566975
5	9	admin_credit	credit	1000.00	0.00	1000.00	0.00	0.00	admin_action	1	Admin credit of $1000.00 by admin@tradeo.io	1	2026-03-21 21:32:34.036752
6	9	instance_allocation_released	debit	0.00	1000.00	1000.00	0.00	0.00	bot_instance	16	NovaGrid X #1 — locked capital released	\N	2026-03-22 01:32:57.2141
7	9	capital_returned	credit	993.69	1000.00	1993.69	0.00	0.00	bot_instance	16	NovaGrid X #1 closed — $993.69 returned to balance	\N	2026-03-22 01:32:57.220829
8	9	instance_allocation_released	debit	0.00	1793.69	1793.69	0.00	0.00	bot_instance	17	NovaGrid X #2 — locked capital released	\N	2026-03-22 02:01:45.521552
9	9	capital_returned	credit	100.55	1793.69	1894.24	0.00	0.00	bot_instance	17	NovaGrid X #2 closed — $100.55 returned to balance	\N	2026-03-22 02:01:45.527417
10	9	withdrawal_requested	lock	200.00	1894.24	1694.24	0.00	200.00	withdrawal_request	WD-4548	Withdrawal request WD-4548 — $200.00 BTC pending review	\N	2026-03-22 02:05:59.148501
11	9	withdrawal_rejected	unlock	200.00	1694.24	1894.24	200.00	0.00	withdrawal_request	WD-4548	Withdrawal WD-4548 rejected — $200.00 returned to available balance	1	2026-03-22 02:09:24.323785
12	9	withdrawal_requested	lock	500.00	1894.24	1394.24	0.00	500.00	withdrawal_request	WD-842F	Withdrawal request WD-842F — $500.00 BTC pending review	\N	2026-03-22 02:09:52.603509
13	9	withdrawal_approved	debit	500.00	1394.24	1394.24	500.00	0.00	withdrawal_request	WD-842F	Withdrawal WD-842F finalized — $500.00 sent via BTC	1	2026-03-22 02:10:36.472253
14	9	withdrawal_approved	debit	0.00	1394.24	1394.24	0.00	0.00	withdrawal_request	WD-842F	Withdrawal WD-842F finalized — $500.00 sent via BTC	1	2026-03-22 02:10:51.658716
15	9	withdrawal_requested	lock	300.00	1394.24	1094.24	0.00	300.00	withdrawal_request	WD-C232	Withdrawal request WD-C232 — $300.00 BTC pending review	\N	2026-03-22 03:18:25.935132
16	9	instance_allocation_released	debit	100.00	1094.24	1094.24	300.00	200.00	bot_instance	18	NovaGrid X #3 — locked capital released	\N	2026-03-22 03:30:08.265324
17	9	capital_returned	credit	100.62	1094.24	1194.86	200.00	200.00	bot_instance	18	NovaGrid X #3 closed — $100.62 returned to balance	\N	2026-03-22 03:30:08.275268
18	9	withdrawal_approved	debit	200.00	94.86	94.86	200.00	0.00	withdrawal_request	WD-C232	Withdrawal WD-C232 finalized — $300.00 sent via BTC	1	2026-03-22 16:26:20.639691
19	9	withdrawal_approved	debit	0.00	94.86	94.86	0.00	0.00	withdrawal_request	WD-C232	Withdrawal WD-C232 finalized — $300.00 sent via BTC	1	2026-03-22 16:26:24.966026
20	9	admin_credit	credit	10000.00	94.86	10094.86	0.00	0.00	admin_action	1	Admin credit of $10000.00 by admin@tradeo.io	1	2026-03-22 16:28:12.51816
21	9	instance_allocation_released	debit	0.00	10094.86	10094.86	0.00	0.00	bot_instance	21	Alpha Scalper #1 — locked capital released	\N	2026-03-22 16:29:15.342732
22	9	capital_returned	credit	994.01	10094.86	11088.87	0.00	0.00	bot_instance	21	Alpha Scalper #1 closed — $994.01 returned to balance	\N	2026-03-22 16:29:15.349524
\.


--
-- Data for Name: withdrawal_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.withdrawal_requests (id, user_id, amount, network_fee, final_amount, method, wallet, notes, status, admin_note, processed_date, tx_hash, rejection_reason, created_at, updated_at) FROM stdin;
WD-1584	6	500.00	0.1500	499.8500	BTC	kkkkkkkkkkkkkkkkoooouojlkjkjlljk		Sent	\N	2026-03-21	\N	\N	2026-03-21 17:01:02.146372	2026-03-21 18:08:03.162
WD-44C4	6	700.00	0.2100	699.7900	BTC	ioioioioioioioioioioi		Sent	\N	2026-03-21	\N	\N	2026-03-21 21:25:46.77821	2026-03-21 21:26:51.56
WD-4548	9	200.00	0.0600	199.9400	BTC	seseseseseseseseeesese		Rejected	\N	2026-03-22	\N	\N	2026-03-22 02:05:59.110046	2026-03-22 02:09:24.317
WD-842F	9	500.00	0.1500	499.8500	BTC	seseseseseseseseeesese		Sent	\N	2026-03-22	\N	\N	2026-03-22 02:09:52.596821	2026-03-22 02:10:51.652
WD-C232	9	300.00	0.0900	299.9100	BTC	seseseseseseseseeesese		Sent		2026-03-22	\N	\N	2026-03-22 03:18:25.897243	2026-03-22 16:26:24.957
\.


--
-- Name: activity_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.activity_log_id_seq', 77, true);


--
-- Name: admin_notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_notifications_id_seq', 8, true);


--
-- Name: bot_instance_events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bot_instance_events_id_seq', 65, true);


--
-- Name: bot_instances_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bot_instances_id_seq', 24, true);


--
-- Name: bot_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bot_requests_id_seq', 25, true);


--
-- Name: bots_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bots_id_seq', 6, true);


--
-- Name: deletion_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.deletion_requests_id_seq', 3, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 115, true);


--
-- Name: password_reset_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.password_reset_tokens_id_seq', 4, true);


--
-- Name: sessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.sessions_id_seq', 91, true);


--
-- Name: user_bot_access_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_bot_access_id_seq', 7, true);


--
-- Name: user_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_profiles_id_seq', 8, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 10, true);


--
-- Name: wallet_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.wallet_transactions_id_seq', 22, true);


--
-- Name: activity_log activity_log_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_log
    ADD CONSTRAINT activity_log_pkey PRIMARY KEY (id);


--
-- Name: admin_notifications admin_notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_notifications
    ADD CONSTRAINT admin_notifications_pkey PRIMARY KEY (id);


--
-- Name: bot_instance_events bot_instance_events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bot_instance_events
    ADD CONSTRAINT bot_instance_events_pkey PRIMARY KEY (id);


--
-- Name: bot_instances bot_instances_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bot_instances
    ADD CONSTRAINT bot_instances_pkey PRIMARY KEY (id);


--
-- Name: bot_requests bot_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bot_requests
    ADD CONSTRAINT bot_requests_pkey PRIMARY KEY (id);


--
-- Name: bots bots_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bots
    ADD CONSTRAINT bots_pkey PRIMARY KEY (id);


--
-- Name: deletion_requests deletion_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deletion_requests
    ADD CONSTRAINT deletion_requests_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_token_unique UNIQUE (token);


--
-- Name: payment_requests payment_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_requests
    ADD CONSTRAINT payment_requests_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_session_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_session_token_unique UNIQUE (session_token);


--
-- Name: transactions transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_pkey PRIMARY KEY (id);


--
-- Name: user_bot_access user_bot_access_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_bot_access
    ADD CONSTRAINT user_bot_access_pkey PRIMARY KEY (id);


--
-- Name: user_profiles user_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_profiles
    ADD CONSTRAINT user_profiles_pkey PRIMARY KEY (id);


--
-- Name: user_profiles user_profiles_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_profiles
    ADD CONSTRAINT user_profiles_user_id_unique UNIQUE (user_id);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (id);


--
-- Name: withdrawal_requests withdrawal_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.withdrawal_requests
    ADD CONSTRAINT withdrawal_requests_pkey PRIMARY KEY (id);


--
-- Name: activity_log activity_log_admin_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_log
    ADD CONSTRAINT activity_log_admin_user_id_users_id_fk FOREIGN KEY (admin_user_id) REFERENCES public.users(id);


--
-- Name: admin_notifications admin_notifications_recipient_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_notifications
    ADD CONSTRAINT admin_notifications_recipient_user_id_users_id_fk FOREIGN KEY (recipient_user_id) REFERENCES public.users(id);


--
-- Name: admin_notifications admin_notifications_sent_by_admin_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_notifications
    ADD CONSTRAINT admin_notifications_sent_by_admin_id_users_id_fk FOREIGN KEY (sent_by_admin_id) REFERENCES public.users(id);


--
-- Name: bot_instances bot_instances_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bot_instances
    ADD CONSTRAINT bot_instances_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: bot_requests bot_requests_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bot_requests
    ADD CONSTRAINT bot_requests_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: deletion_requests deletion_requests_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deletion_requests
    ADD CONSTRAINT deletion_requests_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: password_reset_tokens password_reset_tokens_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: payment_requests payment_requests_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_requests
    ADD CONSTRAINT payment_requests_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: sessions sessions_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: transactions transactions_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_bot_access user_bot_access_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_bot_access
    ADD CONSTRAINT user_bot_access_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_profiles user_profiles_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_profiles
    ADD CONSTRAINT user_profiles_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: wallet_transactions wallet_transactions_created_by_admin_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_created_by_admin_id_users_id_fk FOREIGN KEY (created_by_admin_id) REFERENCES public.users(id);


--
-- Name: wallet_transactions wallet_transactions_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: withdrawal_requests withdrawal_requests_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.withdrawal_requests
    ADD CONSTRAINT withdrawal_requests_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict vadTXcbedvhVuI65CEUFYLmPFPVHX30SBiSB6OxeveqzcQlTh5thnhDSzaxlltm

