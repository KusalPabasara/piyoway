import React from 'react';
import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
    Image,
    Link,
    Font
} from '@react-pdf/renderer';

// Minimalist, premium SaaS-oriented theme
const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        paddingTop: 40,
        paddingHorizontal: 40,
        paddingBottom: 80, // Prevent overlap with fixed footer
        fontFamily: 'Helvetica',
        color: '#111827',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        marginBottom: 40,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 100, // Fixed width for columns
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
        letterSpacing: -0.5,
    },
    tripNameContainer: {
        flex: 1,
        textAlign: 'center',
    },
    tripNameHeader: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#111827',
        textAlign: 'center',
    },
    subtitleContainer: {
        width: 100,
        alignItems: 'flex-end',
    },
    tripSubtitle: {
        fontSize: 10,
        color: '#9CA3AF',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },
    tripName: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 24,
        color: '#111827',
        letterSpacing: -0.5,
    },
    overviewGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 40,
    },
    statCard: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: 20,
        marginHorizontal: 10,
        backgroundColor: '#FFFFFF',
    },
    statLabel: {
        fontSize: 8,
        color: '#6B7280',
        textTransform: 'uppercase',
        marginBottom: 8,
        letterSpacing: 1,
        fontWeight: 'bold',
    },
    statValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#111827',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'normal',
        marginBottom: 24,
        color: '#111827',
    },
    dayContainer: {
        marginBottom: 40,
        breakInside: 'avoid',
    },
    dayHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        paddingBottom: 8,
    },
    dayBadge: {
        backgroundColor: '#111827',
        color: '#FFFFFF',
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 12,
        fontSize: 10,
        fontWeight: 'bold',
        marginRight: 10,
    },
    dayTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#111827',
    },
    timelineRow: {
        flexDirection: 'row',
        marginBottom: 30,
    },
    timelineLeft: {
        width: 60,
        alignItems: 'center',
        position: 'relative',
    },
    timelineLine: {
        position: 'absolute',
        top: 24,
        bottom: -30, // Extend to next item
        width: 2,
        backgroundColor: '#E5E7EB',
    },
    timelineDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#6B7280',
        marginTop: 6,
        zIndex: 10,
    },
    timelineRight: {
        flex: 1,
    },
    placeCard: {
        borderWidth: 1,
        borderColor: '#F0F0F0',
        borderRadius: 10,
        padding: 14,
        backgroundColor: '#FFFFFF',
    },
    placeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 6,
    },
    placeTime: {
        fontSize: 10,
        color: '#9CA3AF',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    placeName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 4,
    },
    placeLocation: {
        fontSize: 10,
        color: '#6B7280',
        marginBottom: 10,
    },
    placeContentContainer: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    placeImage: {
        width: 80,
        height: 60,
        borderRadius: 6,
        objectFit: 'cover',
        marginRight: 12,
    },
    placeDesc: {
        flex: 1,
        fontSize: 10,
        color: '#4B5563',
        lineHeight: 1.4,
    },
    smartDetailsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    smartDetailText: {
        fontSize: 9,
        color: '#6B7280',
        marginRight: 12,
    },
    linkMap: {
        color: '#2563EB',
        textDecoration: 'none',
        fontSize: 10,
        fontWeight: 'bold',
        marginTop: 6,
    },
    insightsContainer: {
        marginTop: 20,
    },
    insightGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 40,
    },
    insightBox: {
        width: '45%',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 16,
        marginBottom: 20,
        marginRight: '5%',
    },
    insightSection: {
        marginBottom: 24,
    },
    insightSubtitle: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#111827',
    },
    insightBulletLine: {
        flexDirection: 'row',
        marginBottom: 6,
    },
    insightBulletPoint: {
        width: 12,
        fontSize: 10,
        color: '#6B7280',
    },
    insightBulletText: {
        flex: 1,
        fontSize: 10,
        color: '#4B5563',
        lineHeight: 1.4,
    },
    aiOverviewText: {
        fontSize: 10,
        lineHeight: 1.5,
        color: '#374151',
        marginBottom: 20,
    },
    footerContainer: {
        position: 'absolute',
        bottom: 40,
        left: 40,
        right: 40,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        paddingTop: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    footerText: {
        fontSize: 9,
        color: '#9CA3AF',
    }
});

export interface TripInsights {
    experience: string;
    culture: string[];
    nature: string[];
    budget: string[];
    food: string[];
    tips: string[];
}

interface TripDocumentProps {
    itineraryUrl?: string;
    title: string;
    totalDays: number;
    travelers: number;
    budgetEstimate: { low: number; high: number };
    dayGroups: Record<number, any[]>;
    insights?: TripInsights;
}

export const TripDocument: React.FC<TripDocumentProps> = ({
    title,
    totalDays,
    travelers,
    budgetEstimate,
    dayGroups,
    insights
}) => {
    // Generate simple bullet points wrapper
    const BulletList = ({ items }: { items?: string[] }) => (
        <View>
            {items?.map((item, i) => (
                <View key={i} style={styles.insightBulletLine}>
                    <Text style={styles.insightBulletPoint}>•</Text>
                    <Text style={styles.insightBulletText}>{item.replace(/^\*+/, '').replace(/\*+$/, '')}</Text>
                </View>
            ))}
        </View>
    );

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                {/* Header Redesign */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoText}>Piyoway</Text>
                    </View>
                    <View style={styles.tripNameContainer}>
                        {/* Optionally center title here if it's short, but per requirements we just want Logo - Trip Name - Itinerary */}
                    </View>
                    <View style={styles.subtitleContainer}>
                        <Text style={styles.tripSubtitle}>TRIP ITINERARY</Text>
                    </View>
                </View>

                {/* Main Info */}
                <Text style={styles.tripName}>{title}</Text>

                {/* 3-Column Summary Cards */}
                <View style={styles.overviewGrid}>
                    <View style={[styles.statCard, { marginLeft: 0 }]}>
                        <Text style={styles.statLabel}>Duration</Text>
                        <Text style={styles.statValue}>{totalDays} Days</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Travelers</Text>
                        <Text style={styles.statValue}>{travelers} People</Text>
                    </View>
                    <View style={[styles.statCard, { marginRight: 0 }]}>
                        <Text style={styles.statLabel}>Est. Budget</Text>
                        <Text style={styles.statValue}>${budgetEstimate.low} - ${budgetEstimate.high}</Text>
                    </View>
                </View>

                {/* Day by Day Plan */}
                <Text style={styles.sectionTitle}>Your Schedule</Text>

                {Object.entries(dayGroups)
                    .sort((a, b) => Number(a[0]) - Number(b[0]))
                    .map(([day, items]) => (
                        <View key={day} style={styles.dayContainer}>
                            <View style={styles.dayHeader}>
                                <Text style={styles.dayBadge}>DAY {day}</Text>
                            </View>

                            {items.map((item: any, i: number) => {
                                const timeLabel = item.time === 'MORNING' ? 'Morning' : item.time === 'AFTERNOON' ? 'Afternoon' : item.time === 'EVENING' ? 'Evening' : 'Flexible';
                                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.title + ' ' + (item.location || ''))}`;
                                const isLast = i === items.length - 1;

                                return (
                                    <View key={item.id || i} style={styles.timelineRow} wrap={false}>
                                        {/* Left: Timeline Indicator */}
                                        <View style={styles.timelineLeft}>
                                            <View style={styles.timelineDot} />
                                            {!isLast && <View style={styles.timelineLine} />}
                                        </View>

                                        {/* Right: Content Card */}
                                        <View style={styles.timelineRight}>
                                            <View style={styles.placeCard}>
                                                <View style={styles.placeHeader}>
                                                    <View>
                                                        <Text style={styles.placeName}>{item.title}</Text>
                                                        <Text style={styles.placeLocation}>Loc: {item.location || 'Sri Lanka'}</Text>
                                                    </View>
                                                    <Text style={styles.placeTime}>{timeLabel}</Text>
                                                </View>

                                                <View style={styles.placeContentContainer}>
                                                    {item.image ? (
                                                        <Image src={item.image} style={styles.placeImage} />
                                                    ) : (
                                                        <View style={[styles.placeImage, { backgroundColor: '#F3F4F6' }]} />
                                                    )}
                                                    <View style={{ flex: 1 }}>
                                                        <Text style={styles.placeDesc}>
                                                            {item.description || `Explore the beautiful attractions and local culture of ${item.title}.`}
                                                        </Text>
                                                        <Link src={mapsUrl} style={styles.linkMap}>View on Map ↗</Link>
                                                    </View>
                                                </View>

                                                {/* Smart Details Row */}
                                                <View style={styles.smartDetailsRow}>
                                                    <Text style={styles.smartDetailText}>Time: {item.duration || '1-2 hrs'}</Text>
                                                    <Text style={styles.smartDetailText}>Best: {timeLabel}</Text>
                                                    <Text style={styles.smartDetailText}>Tip: Arrive early</Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    ))}

                <View style={styles.footerContainer} fixed>
                    <Text style={styles.footerText}>Generated by Piyoway</Text>
                    <Text style={styles.footerText}>piyoway.com</Text>
                    <Text style={styles.footerText} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
                </View>
            </Page>

            {/* NEW PAGE: Trip Insights */}
            {insights && (
                <Page size="A4" style={styles.page}>
                    <View style={styles.header}>
                        <View style={styles.logoContainer}>
                            <Text style={styles.logoText}>Piyoway</Text>
                        </View>
                        <View style={styles.tripNameContainer} />
                        <View style={styles.subtitleContainer}>
                            <Text style={styles.tripSubtitle}>TRIP INSIGHTS</Text>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>Trip Insights</Text>

                    {/* Summary Boxes */}
                    <View style={styles.insightGrid}>
                        <View style={styles.insightBox}>
                            <Text style={styles.statLabel}>Experience Level</Text>
                            <Text style={styles.statValue}>Standard / Premium</Text>
                        </View>
                        <View style={styles.insightBox}>
                            <Text style={styles.statLabel}>Trip Style</Text>
                            <Text style={styles.statValue}>Culture + Nature</Text>
                        </View>
                    </View>

                    <View style={styles.insightSection}>
                        <Text style={styles.insightSubtitle}>What You&apos;ll Experience</Text>
                        <Text style={styles.aiOverviewText}>{insights.experience || 'A wonderful trip down south.'}</Text>
                    </View>

                    {insights.culture && insights.culture.length > 0 && (
                        <View style={styles.insightSection}>
                            <Text style={styles.insightSubtitle}>Cultural Highlights</Text>
                            <BulletList items={insights.culture} />
                        </View>
                    )}

                    {insights.nature && insights.nature.length > 0 && (
                        <View style={styles.insightSection}>
                            <Text style={styles.insightSubtitle}>Nature Highlights</Text>
                            <BulletList items={insights.nature} />
                        </View>
                    )}

                    {insights.budget && insights.budget.length > 0 && (
                        <View style={styles.insightSection}>
                            <Text style={styles.insightSubtitle}>Budget Strategy</Text>
                            <BulletList items={insights.budget} />
                        </View>
                    )}

                    {insights.food && insights.food.length > 0 && (
                        <View style={styles.insightSection}>
                            <Text style={styles.insightSubtitle}>Local Food to Try</Text>
                            <BulletList items={insights.food} />
                        </View>
                    )}

                    {insights.tips && insights.tips.length > 0 && (
                        <View style={styles.insightSection}>
                            <Text style={styles.insightSubtitle}>Smart Travel Tips</Text>
                            <BulletList items={insights.tips} />
                        </View>
                    )}

                    <View style={styles.footerContainer} fixed>
                        <Text style={styles.footerText}>Generated by Piyoway</Text>
                        <Text style={styles.footerText}>piyoway.com</Text>
                        <Text style={styles.footerText} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
                    </View>
                </Page>
            )}
        </Document>
    );
};
