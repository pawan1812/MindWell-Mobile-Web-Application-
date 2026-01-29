/**
 * ===========================================
 * RESOURCES CONTROLLER
 * ===========================================
 * Provides emergency resources and professional help information
 */

const { successResponse } = require('../utils/apiResponse');

/**
 * @desc    Get emergency and crisis resources
 * @route   GET /api/resources/emergency
 * @access  Public
 */
const getEmergencyResources = (req, res) => {
    const resources = {
        crisis: {
            title: 'If you are in immediate danger',
            description: 'Please call emergency services or go to your nearest emergency room.',
            contacts: [
                {
                    name: 'Emergency Services',
                    number: '911',
                    available: '24/7',
                    type: 'emergency'
                }
            ]
        },
        helplines: [
            {
                name: 'National Suicide Prevention Lifeline',
                number: '988',
                website: 'https://988lifeline.org',
                available: '24/7, Free, Confidential',
                description: 'If you or someone you know is in crisis, call or text 988.'
            },
            {
                name: 'Crisis Text Line',
                number: 'Text HOME to 741741',
                website: 'https://www.crisistextline.org',
                available: '24/7',
                description: 'Free, 24/7 support via text message.'
            },
            {
                name: 'SAMHSA National Helpline',
                number: '1-800-662-4357',
                website: 'https://www.samhsa.gov/find-help/national-helpline',
                available: '24/7, 365 days a year',
                description: 'Treatment referral service for mental health and substance abuse.'
            },
            {
                name: 'NAMI Helpline',
                number: '1-800-950-6264',
                website: 'https://www.nami.org/help',
                available: 'Mon-Fri, 10am-10pm ET',
                description: 'Information, resources, and support for mental health conditions.'
            },
            {
                name: 'Veterans Crisis Line',
                number: '1-800-273-8255 (Press 1)',
                website: 'https://www.veteranscrisisline.net',
                available: '24/7',
                description: 'Connects veterans in crisis with qualified responders.'
            }
        ],
        selfHarmPrevention: {
            title: 'Self-Harm Support',
            resources: [
                {
                    name: 'To Write Love on Her Arms',
                    website: 'https://twloha.com',
                    description: 'A movement dedicated to hope and finding help.'
                },
                {
                    name: 'Self-Injury Outreach & Support',
                    website: 'https://sioutreach.org',
                    description: 'Non-judgmental support and resources.'
                }
            ]
        },
        internationalResources: {
            title: 'International Crisis Lines',
            description: 'For international resources, please visit:',
            websites: [
                {
                    name: 'International Association for Suicide Prevention',
                    url: 'https://www.iasp.info/resources/Crisis_Centres/'
                },
                {
                    name: 'Befrienders Worldwide',
                    url: 'https://www.befrienders.org/'
                }
            ]
        }
    };

    return successResponse(res, 200, 'Emergency resources retrieved successfully', {
        resources,
        disclaimer: 'This information is for reference only. Always contact professional services in case of emergency.'
    });
};

/**
 * @desc    Get professional help resources
 * @route   GET /api/resources/professional
 * @access  Public
 */
const getProfessionalResources = (req, res) => {
    const resources = {
        findTherapist: [
            {
                name: 'Psychology Today Therapist Finder',
                website: 'https://www.psychologytoday.com/us/therapists',
                description: 'Search for therapists by location, specialty, and insurance.'
            },
            {
                name: 'GoodTherapy',
                website: 'https://www.goodtherapy.org',
                description: 'Directory of mental health professionals.'
            },
            {
                name: 'Open Path Collective',
                website: 'https://openpathcollective.org',
                description: 'Affordable therapy sessions ($30-$80 per session).'
            }
        ],
        onlineTherapy: [
            {
                name: 'BetterHelp',
                website: 'https://www.betterhelp.com',
                description: 'Online counseling and therapy services.'
            },
            {
                name: 'Talkspace',
                website: 'https://www.talkspace.com',
                description: 'Connect with licensed therapists online.'
            },
            {
                name: '7 Cups',
                website: 'https://www.7cups.com',
                description: 'Free online chat with trained listeners.'
            }
        ],
        communitySupport: [
            {
                name: 'NAMI Support Groups',
                website: 'https://www.nami.org/Support-Education/Support-Groups',
                description: 'Free peer-led support groups.'
            },
            {
                name: 'Mental Health America',
                website: 'https://www.mhanational.org',
                description: 'Resources, screening tools, and community support.'
            },
            {
                name: 'DBSA (Depression and Bipolar Support Alliance)',
                website: 'https://www.dbsalliance.org',
                description: 'Support groups and wellness resources.'
            }
        ],
        educationalResources: [
            {
                name: 'NIMH (National Institute of Mental Health)',
                website: 'https://www.nimh.nih.gov',
                description: 'Research-based information on mental health conditions.'
            },
            {
                name: 'HelpGuide',
                website: 'https://www.helpguide.org',
                description: 'Mental health guides and self-help strategies.'
            },
            {
                name: 'Mind (UK)',
                website: 'https://www.mind.org.uk',
                description: 'Information and support for mental health.'
            }
        ]
    };

    return successResponse(res, 200, 'Professional resources retrieved successfully', {
        resources,
        note: 'These resources are provided for informational purposes. Please consult with a healthcare professional for personalized advice.'
    });
};

/**
 * @desc    Get self-care tips
 * @route   GET /api/resources/self-care
 * @access  Public
 */
const getSelfCareTips = (req, res) => {
    const tips = {
        daily: [
            {
                category: 'Physical',
                tips: [
                    'Get 7-9 hours of sleep each night',
                    'Stay hydrated - drink at least 8 glasses of water',
                    'Take short walks or stretch breaks',
                    'Eat regular, nutritious meals',
                    'Practice deep breathing exercises'
                ]
            },
            {
                category: 'Mental',
                tips: [
                    'Practice gratitude journaling',
                    'Take regular breaks from screens',
                    'Set realistic daily goals',
                    'Challenge negative thoughts',
                    'Learn something new each day'
                ]
            },
            {
                category: 'Emotional',
                tips: [
                    'Express your feelings through journaling',
                    'Connect with supportive people',
                    'Allow yourself to feel emotions without judgment',
                    'Practice self-compassion',
                    'Celebrate small victories'
                ]
            },
            {
                category: 'Social',
                tips: [
                    'Reach out to a friend or family member',
                    'Join a community or support group',
                    'Set healthy boundaries',
                    'Practice active listening',
                    'Volunteer or help others'
                ]
            }
        ],
        coping: {
            stress: [
                '4-7-8 breathing technique',
                'Progressive muscle relaxation',
                'Mindfulness meditation',
                'Physical exercise',
                'Time in nature'
            ],
            anxiety: [
                '5-4-3-2-1 grounding technique',
                'Box breathing',
                'Limit caffeine intake',
                'Challenge anxious thoughts',
                'Create a worry time period'
            ],
            lowMood: [
                'Behavioral activation - do one enjoyable activity',
                'Get some sunlight',
                'Listen to uplifting music',
                'Practice self-compassion',
                'Reach out to someone you trust'
            ]
        }
    };

    return successResponse(res, 200, 'Self-care tips retrieved successfully', { tips });
};

module.exports = {
    getEmergencyResources,
    getProfessionalResources,
    getSelfCareTips
};
