import React from 'react';
import Head from 'next/head';

import type { NextPage, GetServerSideProps } from 'next';
import CertificateView from '@/src/certificate/views/CertificateView';
import { IndexController } from '@/src/index/controller/IndexController';
import { NavbarData } from '@/utils/navbarData';
import { withNavbarSSR } from '@/utils/withNavbarSSR';

interface CertificatePageProps {
    navbarData: NavbarData;
}

const CertificatePage: NextPage<CertificatePageProps> = ({ navbarData }) => (
    <div>
        <IndexController navbarData={navbarData}>
            <Head>
                <link rel="icon" href="/favicon.ico" type="image/ico" sizes="70x70" />
                <title>Training Certificate | TechPratham - India's Leading IT Training Institute</title>
                <link rel="canonical" href="https://www.techpratham.com/training-certificate" />
                <meta name="description" content="Download and verify your TechPratham training certificates. Showcase your achievements and boost your career with recognized credentials." />
                <meta name="keywords" content="TechPratham Certificate, Training Certificate, IT Certification, Course Completion, TechPratham Credentials" />
                <meta name="author" content="techpratham" />

                <meta property="og:title" content="Training Certificate | TechPratham - India's Leading IT Training Institute" />
                <meta property="og:description" content="Access and verify your TechPratham training certificates. Demonstrate your skills and accomplishments." />
                <meta property="og:image" content="/navbar/techpratham.svg" />
                <meta property="og:url" content="https://www.techpratham.com/training-certificate" />

                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content="Training Certificate | TechPratham - India's Leading IT Training Institute" />
                <meta name="twitter:description" content="Showcase your TechPratham training certificates and advance your IT career." />
                <meta name="twitter:image" content="/navbar/techpratham.svg" />
            </Head>

            <CertificateView />
        </IndexController>
    </div>
);

export const getServerSideProps: GetServerSideProps<CertificatePageProps> = withNavbarSSR();

export default CertificatePage;