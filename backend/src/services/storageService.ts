import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config.js';
import { getSupabaseClient, DbSOW, DbStatusHistory, DbSignatory, DbComparison } from './supabaseService.js';

// In-memory storage for local development without Supabase
const localStorage = {
  sows: new Map<string, DbSOW>(),
  statusHistory: new Map<string, DbStatusHistory[]>(),
  signatories: new Map<string, DbSignatory[]>(),
  comparisons: new Map<string, DbComparison>(),
  sowCounter: 0,
};

// Helper to get next SOW number
function getNextSOWNumber(): string {
  localStorage.sowCounter++;
  return `SOW-${String(localStorage.sowCounter).padStart(3, '0')}`;
}

// SOW Operations
export async function createSOW(data: Partial<DbSOW>): Promise<DbSOW> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    // Use Supabase
    const { data: sow, error } = await supabase
      .from('sows')
      .insert({
        sow_number: data.sow_number || getNextSOWNumber(),
        client_name: data.client_name || 'Unknown',
        status: data.status || 'Started',
        effective_start_date: data.effective_start_date,
        effective_end_date: data.effective_end_date,
        minimum_engagement_months: data.minimum_engagement_months,
        scope: data.scope,
        hourly_rates: data.hourly_rates,
        pdf_url: data.pdf_url,
        extracted_data: data.extracted_data,
      })
      .select()
      .single();
    
    if (error) throw new Error(`Failed to create SOW: ${error.message}`);
    return sow;
  }
  
  // Local storage fallback
  const id = uuidv4();
  const now = new Date().toISOString();
  const sow: DbSOW = {
    id,
    sow_number: data.sow_number || getNextSOWNumber(),
    client_name: data.client_name || 'Unknown',
    version: 1,
    status: data.status || 'Started',
    effective_start_date: data.effective_start_date || null,
    effective_end_date: data.effective_end_date || null,
    minimum_engagement_months: data.minimum_engagement_months || null,
    scope: data.scope || null,
    hourly_rates: data.hourly_rates || null,
    pdf_url: data.pdf_url || null,
    extracted_data: data.extracted_data || null,
    created_at: now,
    updated_at: now,
  };
  
  localStorage.sows.set(id, sow);
  localStorage.statusHistory.set(id, [{
    id: uuidv4(),
    sow_id: id,
    old_status: null,
    new_status: sow.status,
    changed_at: now,
  }]);
  
  return sow;
}

export async function getAllSOWs(status?: string): Promise<DbSOW[]> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    let query = supabase.from('sows').select('*').order('created_at', { ascending: false });
    if (status) {
      query = query.eq('status', status);
    }
    const { data, error } = await query;
    if (error) throw new Error(`Failed to fetch SOWs: ${error.message}`);
    return data || [];
  }
  
  // Local storage
  let sows = Array.from(localStorage.sows.values());
  if (status) {
    sows = sows.filter(s => s.status === status);
  }
  return sows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getSOWById(id: string): Promise<DbSOW | null> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    const { data, error } = await supabase.from('sows').select('*').eq('id', id).single();
    if (error) return null;
    return data;
  }
  
  return localStorage.sows.get(id) || null;
}

export async function updateSOW(id: string, data: Partial<DbSOW>): Promise<DbSOW | null> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    const { data: sow, error } = await supabase
      .from('sows')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(`Failed to update SOW: ${error.message}`);
    return sow;
  }
  
  const sow = localStorage.sows.get(id);
  if (!sow) return null;
  
  const updated: DbSOW = {
    ...sow,
    ...data,
    updated_at: new Date().toISOString(),
  };
  localStorage.sows.set(id, updated);
  return updated;
}

export async function deleteSOW(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    const { error } = await supabase.from('sows').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete SOW: ${error.message}`);
    return true;
  }
  
  return localStorage.sows.delete(id);
}

export async function updateSOWStatus(id: string, newStatus: string): Promise<{ sow: DbSOW; history: DbStatusHistory[] }> {
  const sow = await getSOWById(id);
  if (!sow) throw new Error('SOW not found');
  
  const oldStatus = sow.status;
  const supabase = getSupabaseClient();
  
  if (supabase) {
    // Update SOW
    await supabase.from('sows').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', id);
    
    // Add history
    await supabase.from('status_history').insert({
      sow_id: id,
      old_status: oldStatus,
      new_status: newStatus,
    });
    
    const updatedSow = await getSOWById(id);
    const history = await getStatusHistory(id);
    return { sow: updatedSow!, history };
  }
  
  // Local storage
  const now = new Date().toISOString();
  sow.status = newStatus;
  sow.updated_at = now;
  localStorage.sows.set(id, sow);
  
  const historyList = localStorage.statusHistory.get(id) || [];
  historyList.push({
    id: uuidv4(),
    sow_id: id,
    old_status: oldStatus,
    new_status: newStatus,
    changed_at: now,
  });
  localStorage.statusHistory.set(id, historyList);
  
  return { sow, history: historyList };
}

export async function getStatusHistory(sowId: string): Promise<DbStatusHistory[]> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    const { data, error } = await supabase
      .from('status_history')
      .select('*')
      .eq('sow_id', sowId)
      .order('changed_at', { ascending: false });
    if (error) return [];
    return data || [];
  }
  
  return localStorage.statusHistory.get(sowId) || [];
}

export async function getExpiringSoon(days: number = 30): Promise<DbSOW[]> {
  const supabase = getSupabaseClient();
  const now = new Date();
  const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  
  if (supabase) {
    const { data, error } = await supabase
      .from('sows')
      .select('*')
      .gte('effective_end_date', now.toISOString().split('T')[0])
      .lte('effective_end_date', futureDate.toISOString().split('T')[0])
      .order('effective_end_date', { ascending: true });
    if (error) return [];
    return data || [];
  }
  
  // Local storage
  return Array.from(localStorage.sows.values())
    .filter(sow => {
      if (!sow.effective_end_date) return false;
      const endDate = new Date(sow.effective_end_date);
      return endDate >= now && endDate <= futureDate;
    })
    .sort((a, b) => new Date(a.effective_end_date!).getTime() - new Date(b.effective_end_date!).getTime());
}

// Comparison Operations
export async function createComparison(sow1Id: string, sow2Id: string, changes: Record<string, unknown>): Promise<DbComparison> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    const { data, error } = await supabase
      .from('comparisons')
      .insert({
        sow_1_id: sow1Id,
        sow_2_id: sow2Id,
        changes,
      })
      .select()
      .single();
    if (error) throw new Error(`Failed to create comparison: ${error.message}`);
    return data;
  }
  
  // Local storage
  const id = uuidv4();
  const comparison: DbComparison = {
    id,
    sow_1_id: sow1Id,
    sow_2_id: sow2Id,
    changes,
    created_at: new Date().toISOString(),
  };
  localStorage.comparisons.set(id, comparison);
  return comparison;
}

export async function getComparisonById(id: string): Promise<DbComparison | null> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    const { data, error } = await supabase.from('comparisons').select('*').eq('id', id).single();
    if (error) return null;
    return data;
  }
  
  return localStorage.comparisons.get(id) || null;
}

// Signatory Operations
export async function getSignatories(sowId: string): Promise<DbSignatory[]> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    const { data, error } = await supabase
      .from('signatories')
      .select('*')
      .eq('sow_id', sowId);
    if (error) return [];
    return data || [];
  }
  
  return localStorage.signatories.get(sowId) || [];
}

export async function addSignatory(sowId: string, data: Partial<DbSignatory>): Promise<DbSignatory> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    const { data: signatory, error } = await supabase
      .from('signatories')
      .insert({
        sow_id: sowId,
        party: data.party,
        name: data.name,
        title: data.title,
        email: data.email,
        status: 'Pending',
      })
      .select()
      .single();
    if (error) throw new Error(`Failed to add signatory: ${error.message}`);
    return signatory;
  }
  
  // Local storage
  const signatory: DbSignatory = {
    id: uuidv4(),
    sow_id: sowId,
    party: data.party || 'Client',
    name: data.name || '',
    title: data.title || '',
    email: data.email || '',
    signed_at: null,
    status: 'Pending',
  };
  
  const signatories = localStorage.signatories.get(sowId) || [];
  signatories.push(signatory);
  localStorage.signatories.set(sowId, signatories);
  
  return signatory;
}

export async function updateSignatoryStatus(sowId: string, signatoryId: string, status: string, signatureData?: string): Promise<DbSignatory | null> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    const updateData: Record<string, unknown> = {
      status,
      signed_at: status === 'Signed' ? new Date().toISOString() : null,
    };
    
    if (signatureData) {
      updateData.signature_data = signatureData;
    }
    
    const { data, error } = await supabase
      .from('signatories')
      .update(updateData)
      .eq('id', signatoryId)
      .eq('sow_id', sowId)
      .select()
      .single();
    if (error) return null;
    
    // Check if all signed - update SOW status
    const allSignatories = await getSignatories(sowId);
    if (allSignatories.length > 0 && allSignatories.every(s => s.status === 'Signed')) {
      await updateSOWStatus(sowId, 'Completed');
    }
    
    return data;
  }
  
  // Local storage
  const signatories = localStorage.signatories.get(sowId);
  if (!signatories) return null;
  
  const index = signatories.findIndex(s => s.id === signatoryId);
  if (index === -1) return null;
  
  signatories[index].status = status;
  signatories[index].signed_at = status === 'Signed' ? new Date().toISOString() : null;
  if (signatureData) {
    signatories[index].signature_data = signatureData;
  }
  localStorage.signatories.set(sowId, signatories);
  
  // Check if all signed
  if (signatories.every(s => s.status === 'Signed')) {
    await updateSOWStatus(sowId, 'Completed');
  }
  
  return signatories[index];
}

// File Storage
export async function saveFileLocally(buffer: Buffer, filename: string): Promise<string> {
  const uploadDir = config.upload.uploadDir;
  
  // Create uploads directory if it doesn't exist
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  const uniqueFilename = `${Date.now()}-${filename}`;
  const filePath = path.join(uploadDir, uniqueFilename);
  
  fs.writeFileSync(filePath, buffer);
  
  return `/uploads/${uniqueFilename}`;
}

export async function uploadToSupabase(buffer: Buffer, filename: string): Promise<string> {
  const supabase = getSupabaseClient();
  
  if (!supabase) {
    // Fall back to local storage
    return saveFileLocally(buffer, filename);
  }
  
  const uniqueFilename = `${Date.now()}-${filename}`;
  
  const { data, error } = await supabase.storage
    .from('sow-pdfs')
    .upload(uniqueFilename, buffer, {
      contentType: 'application/pdf',
    });
  
  if (error) {
    console.warn('Supabase upload failed, using local storage:', error.message);
    return saveFileLocally(buffer, filename);
  }
  
  const { data: publicUrl } = supabase.storage
    .from('sow-pdfs')
    .getPublicUrl(uniqueFilename);
  
  return publicUrl.publicUrl;
}
