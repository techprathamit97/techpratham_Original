import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { User } from '@/models/user';
import { connectMongo } from '@/utils/mongodb';

// Secret / sensitive fields that must NEVER be returned over the API,
// even to an authorized caller.
const SAFE_PROJECTION = {
    password: 0,
    resetPasswordToken: 0,
    resetPasswordExpiry: 0,
    emailVerificationToken: 0,
    emailVerificationExpiry: 0,
    loginOtpHash: 0,
    loginOtpExpiry: 0,
    loginOtpProofHash: 0,
    loginOtpProofExpiry: 0,
    __v: 0,
} as const;

export async function GET(request: NextRequest) {
    try {
        // 1. Must be authenticated.
        const session = await getServerSession(authOptions);
        const callerEmail = session?.user?.email;

        if (!callerEmail) {
            return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
        }

        const url = new URL(request.url);
        const email = url.searchParams.get('email');

        if (!email) {
            return NextResponse.json({ message: 'Email parameter is required' }, { status: 400 });
        }

        await connectMongo();

        // 2. A caller may read their OWN record. Admins/accountants may read anyone
        //    (needed by the admin dashboards).
        const isSelf = email.toLowerCase() === callerEmail.toLowerCase();

        if (!isSelf) {
            const caller = await User.findOne({ email: callerEmail }, { role: 1 }).lean();
            const callerRole = (caller as any)?.role?.type;
            const privileged = callerRole === 'admin' || callerRole === 'accountant';

            if (!privileged) {
                return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
            }
        }

        // 3. Fetch the target user WITHOUT any secret fields.
        const user = await User.findOne({ email }, SAFE_PROJECTION).lean();

        if (!user) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        return NextResponse.json(user, { status: 200 });
    } catch (error: any) {
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}
