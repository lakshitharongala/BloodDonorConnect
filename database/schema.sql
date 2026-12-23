--
-- PostgreSQL database dump
--

\restrict KAuZSvQomvnZFXOjBT8uGefgnB3X6IjYoB4yA0AbxdLvFdWJmIrUG5uVetnb4Om

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

-- Started on 2026-12-23 17:47:31

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_table_access_method = heap;

--
-- TOC entry 222 (class 1259 OID 16415)
-- Name: blood_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.blood_requests (
    request_id integer NOT NULL,
    requester_id integer NOT NULL,
    donor_id integer NOT NULL,
    blood_group character varying(5) NOT NULL,
    hospital_name character varying(150) NOT NULL,
    city character varying(100) NOT NULL,
    units_required integer NOT NULL,
    required_date date NOT NULL,
    message text,
    status character varying(20) DEFAULT 'Pending'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    share_contact boolean DEFAULT false NOT NULL,
    CONSTRAINT blood_requests_check CHECK ((requester_id <> donor_id)),
    CONSTRAINT blood_requests_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Accepted'::character varying, 'Rejected'::character varying])::text[]))),
    CONSTRAINT blood_requests_units_required_check CHECK ((units_required > 0))
);


--
-- TOC entry 221 (class 1259 OID 16414)
-- Name: blood_requests_request_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.blood_requests_request_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5073 (class 0 OID 0)
-- Dependencies: 221
-- Name: blood_requests_request_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.blood_requests_request_id_seq OWNED BY public.blood_requests.request_id;


--
-- TOC entry 224 (class 1259 OID 16452)
-- Name: blood_support_organizations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.blood_support_organizations (
    organization_id integer NOT NULL,
    organization_name character varying(200) NOT NULL,
    state character varying(100),
    city character varying(100),
    phone character varying(30),
    website character varying(500),
    description text,
    is_verified boolean DEFAULT false NOT NULL,
    verified_at timestamp with time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    coverage_type character varying(20) DEFAULT 'LOCAL'::character varying NOT NULL,
    contact_type character varying(20) DEFAULT 'PHONE'::character varying NOT NULL
);


--
-- TOC entry 223 (class 1259 OID 16451)
-- Name: blood_support_organizations_organization_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.blood_support_organizations_organization_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5074 (class 0 OID 0)
-- Dependencies: 223
-- Name: blood_support_organizations_organization_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.blood_support_organizations_organization_id_seq OWNED BY public.blood_support_organizations.organization_id;


--
-- TOC entry 231 (class 1259 OID 16506)
-- Name: contact_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contact_messages (
    message_id integer NOT NULL,
    full_name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    category character varying(100) NOT NULL,
    message text NOT NULL,
    status character varying(20) DEFAULT 'Pending'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT contact_messages_category_check CHECK (((category)::text = ANY ((ARRAY['General Enquiry'::character varying, 'Feedback'::character varying, 'Suggestions'::character varying, 'Other Enquiries'::character varying])::text[]))),
    CONSTRAINT contact_messages_message_check CHECK (((char_length(TRIM(BOTH FROM message)) >= 1) AND (char_length(TRIM(BOTH FROM message)) <= 2000))),
    CONSTRAINT contact_messages_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Reviewed'::character varying, 'Resolved'::character varying])::text[])))
);


--
-- TOC entry 230 (class 1259 OID 16505)
-- Name: contact_messages_message_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.contact_messages_message_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5075 (class 0 OID 0)
-- Dependencies: 230
-- Name: contact_messages_message_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.contact_messages_message_id_seq OWNED BY public.contact_messages.message_id;


--
-- TOC entry 220 (class 1259 OID 16391)
-- Name: donors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.donors (
    donor_id integer NOT NULL,
    full_name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    password character varying(255) NOT NULL,
    phone character varying(10) NOT NULL,
    blood_group character varying(5) NOT NULL,
    city character varying(100) NOT NULL,
    address text NOT NULL,
    availability boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    share_phone boolean DEFAULT false NOT NULL,
    latitude double precision,
    longitude double precision,
    live_location_enabled boolean DEFAULT false NOT NULL,
    location_updated_at timestamp with time zone
);


--
-- TOC entry 219 (class 1259 OID 16390)
-- Name: donors_donor_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.donors_donor_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5076 (class 0 OID 0)
-- Dependencies: 219
-- Name: donors_donor_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.donors_donor_id_seq OWNED BY public.donors.donor_id;


--
-- TOC entry 229 (class 1259 OID 16487)
-- Name: issue_reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.issue_reports (
    report_id integer NOT NULL,
    full_name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    category character varying(100) NOT NULL,
    subject character varying(200) NOT NULL,
    description text NOT NULL,
    status character varying(20) DEFAULT 'Pending'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT issue_reports_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'In Progress'::character varying, 'Resolved'::character varying])::text[])))
);


--
-- TOC entry 228 (class 1259 OID 16486)
-- Name: issue_reports_report_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.issue_reports_report_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 5077 (class 0 OID 0)
-- Dependencies: 228
-- Name: issue_reports_report_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.issue_reports_report_id_seq OWNED BY public.issue_reports.report_id;


--
-- TOC entry 4885 (class 2604 OID 16418)
-- Name: blood_requests request_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blood_requests ALTER COLUMN request_id SET DEFAULT nextval('public.blood_requests_request_id_seq'::regclass);


--
-- TOC entry 4889 (class 2604 OID 16455)
-- Name: blood_support_organizations organization_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blood_support_organizations ALTER COLUMN organization_id SET DEFAULT nextval('public.blood_support_organizations_organization_id_seq'::regclass);


--
-- TOC entry 4897 (class 2604 OID 16509)
-- Name: contact_messages message_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_messages ALTER COLUMN message_id SET DEFAULT nextval('public.contact_messages_message_id_seq'::regclass);


--
-- TOC entry 4880 (class 2604 OID 16394)
-- Name: donors donor_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.donors ALTER COLUMN donor_id SET DEFAULT nextval('public.donors_donor_id_seq'::regclass);


--
-- TOC entry 4894 (class 2604 OID 16490)
-- Name: issue_reports report_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.issue_reports ALTER COLUMN report_id SET DEFAULT nextval('public.issue_reports_report_id_seq'::regclass);


--
-- TOC entry 4912 (class 2606 OID 16436)
-- Name: blood_requests blood_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blood_requests
    ADD CONSTRAINT blood_requests_pkey PRIMARY KEY (request_id);


--
-- TOC entry 4914 (class 2606 OID 16466)
-- Name: blood_support_organizations blood_support_organizations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blood_support_organizations
    ADD CONSTRAINT blood_support_organizations_pkey PRIMARY KEY (organization_id);


--
-- TOC entry 4918 (class 2606 OID 16524)
-- Name: contact_messages contact_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_messages
    ADD CONSTRAINT contact_messages_pkey PRIMARY KEY (message_id);


--
-- TOC entry 4908 (class 2606 OID 16410)
-- Name: donors donors_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.donors
    ADD CONSTRAINT donors_email_key UNIQUE (email);


--
-- TOC entry 4910 (class 2606 OID 16408)
-- Name: donors donors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.donors
    ADD CONSTRAINT donors_pkey PRIMARY KEY (donor_id);


--
-- TOC entry 4916 (class 2606 OID 16504)
-- Name: issue_reports issue_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.issue_reports
    ADD CONSTRAINT issue_reports_pkey PRIMARY KEY (report_id);


--
-- TOC entry 4919 (class 2606 OID 16442)
-- Name: blood_requests blood_requests_donor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blood_requests
    ADD CONSTRAINT blood_requests_donor_id_fkey FOREIGN KEY (donor_id) REFERENCES public.donors(donor_id);


--
-- TOC entry 4920 (class 2606 OID 16437)
-- Name: blood_requests blood_requests_requester_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.blood_requests
    ADD CONSTRAINT blood_requests_requester_id_fkey FOREIGN KEY (requester_id) REFERENCES public.donors(donor_id);


-- Completed on 2026-12-23 17:47:32

--
-- PostgreSQL database dump complete
--

\unrestrict KAuZSvQomvnZFXOjBT8uGefgnB3X6IjYoB4yA0AbxdLvFdWJmIrUG5uVetnb4Om

