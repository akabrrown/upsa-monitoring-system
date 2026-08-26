'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createOrganization(formData: FormData) {
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const category = formData.get('category') as string;
  const logo_url = formData.get('logo_url') as string;

  const urls = {
    twitter: formData.get('twitter_url') as string,
    facebook: formData.get('facebook_url') as string,
    instagram: formData.get('instagram_url') as string,
    tiktok: formData.get('tiktok_url') as string,
    website: formData.get('website_url') as string,
  };

  if (!name || !slug) {
    return { success: false, error: 'Name and Slug are required.' };
  }

  const supabase = createServiceClient();
  
  // Insert Organization
  const { data: orgData, error: orgError } = await supabase
    .from('organizations')
    .insert({
      name,
      slug,
      category: category || null,
      logo_url: logo_url || null,
      is_active: true
    })
    .select('id')
    .single();

  if (orgError) {
    if (orgError.code === '23505') { // Unique violation
      return { success: false, error: 'An organization with this slug already exists.' };
    }
    return { success: false, error: orgError.message };
  }

  const orgId = orgData.id;

  // Prepare Social Handles
  const handlesToInsert: any[] = [];

  const addHandle = (platform: string, url: string, scrape_method: string) => {
    if (url && url.trim().length > 0) {
      // Basic handle extraction attempt
      let handle = url.split('/').filter(Boolean).pop()?.split('?')[0] || '';
      
      handlesToInsert.push({
        org_id: orgId,
        platform,
        url: url.trim(),
        handle,
        scrape_method
      });
    }
  };

  addHandle('twitter', urls.twitter, 'nitter');
  addHandle('facebook', urls.facebook, 'facebook-rss'); // Or Apify integration
  addHandle('instagram', urls.instagram, 'imginn');
  addHandle('tiktok', urls.tiktok, 'tiktok-api');
  addHandle('website', urls.website, 'rss');

  if (handlesToInsert.length > 0) {
    const { error: handlesError } = await supabase
      .from('social_handles')
      .insert(handlesToInsert);

    if (handlesError) {
      console.error('Error inserting handles:', handlesError);
      // We don't fail the whole request, but we could log it
    }
  }

  revalidatePath('/admin');
  revalidatePath('/dashboard');
  revalidatePath('/feeds');

  return { success: true };
}
