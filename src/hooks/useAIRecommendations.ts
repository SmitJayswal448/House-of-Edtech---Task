import { useState, useEffect } from 'react';
import axios from 'axios';
import { Course } from '../types/course';
import { storage } from '../services/storage';

export const useAIRecommendations = (courses: Course[], enrolled: Set<string>, bookmarked: Set<string>) => {
  const [recommendations, setRecommendations] = useState<Course[]>([]);
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

  useEffect(() => {
    const getRecommendations = async () => {
      // Check cache
      const cached = await storage.getData<Course[]>('ai_recommendations');
      const cacheTime = await storage.getData<number>('ai_recommendations_time');
      
      if (cached && cacheTime && (Date.now() - cacheTime < 3600000)) {
        setRecommendations(cached);
        return;
      }

      if (!apiKey || courses.length === 0) {
        // Fallback: pick 3 courses that are not enrolled
        const available = courses.filter(c => !enrolled.has(c.id));
        const picks = available.sort(() => 0.5 - Math.random()).slice(0, 3);
        setRecommendations(picks);
        return;
      }

      try {
        const availableCourses = courses.filter(c => !enrolled.has(c.id)).map(c => ({ id: c.id, title: c.title, category: c.category }));
        const prompt = `Based on a user who has bookmarked ${bookmarked.size} courses and is enrolled in ${enrolled.size} courses, suggest 3 courses from this list that they would be highly likely to enroll in next. Provide ONLY a single valid JSON array of 3 exact string course IDs, nothing else, no markdown formatting. Course list: ${JSON.stringify(availableCourses)}`;
        
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
          model: 'gpt-4o-mini',
          messages: [{ role: 'system', content: 'You are a helpful educational recommendation engine. Output strict JSON only.' }, { role: 'user', content: prompt }]
        }, {
          headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' }
        });
        
        const content = response.data.choices[0].message.content;
        const idsMatch = content.match(/\[(.*?)\]/s);
        if (idsMatch) {
           const parsedIds = JSON.parse(idsMatch[0]);
           const picks = courses.filter(c => parsedIds.includes(c.id));
           if (picks.length > 0) {
             setRecommendations(picks.slice(0, 3));
             await storage.saveData('ai_recommendations', picks.slice(0, 3));
             await storage.saveData('ai_recommendations_time', Date.now());
             return;
           }
        }
      } catch (e) {
        console.error('[AIRecommendations] OpenAI recommendation failed', e);
      }
      
      // If API fails, just display fallback WITHOUT polluting the persistent cache
      if (recommendations.length === 0) {
        const available = courses.filter(c => !enrolled.has(c.id));
        const picks = available.sort(() => 0.5 - Math.random()).slice(0, 3);
        setRecommendations(picks);
      }
    };

    getRecommendations();
  }, [courses.length, enrolled.size, bookmarked.size]);

  return recommendations;
};
