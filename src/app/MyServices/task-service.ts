import { Inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Task } from '../MyClasses/task';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  [x: string]: any;

  private tasksSubject = new BehaviorSubject<Task[]>([])

  tasks$ = this.tasksSubject.asObservable()

  constructor(@Inject('SUPABASE') private supabase: any) { }

  async loadTasks() {
    const { data, error } = await this.supabase
      .from('trip_info')
      .select('*')
      

    if (!error) {
      this.tasksSubject.next(data || [])
    }
    else {
      console.log("Error:", error)
    }
  }

  async addTask(task:Task){
    await this.supabase
      .from('trip_info')
      .insert(task)
  }

  async updateTask(id:string, task:Task){
     await this.supabase
      .from('trip_info')
      .update(task)
      .eq('id',id)
  }

  async deleteTask(id:string){
     await this.supabase
      .from('trip_info')
      .delete()
      .eq('id',id)
  }

  listenRealtime(){
    this.supabase
    .channel('trip-info-channel')
    .on(
      'postgres_changes',
      {event: '*',schema:'public', table:'trip_info'},
      (payload:any)=>{
        this.handleChange(payload)
      }
    )
    .subscribe()
  }

  private handleChange(payload:any){
    const current = this.tasksSubject.value

    if(payload.eventType === 'INSERT'){
      this.tasksSubject.next([payload.new,...current])
    }

    if(payload.eventType === 'DELETE'){
      this.tasksSubject.next(current.filter(t=>t.id !== payload.old.id))
    }

    if(payload.eventType === 'UPDATE'){
      this.tasksSubject.next(current.map(t=>t.id === payload.new.id ? payload.new:t))
    }

  }

}
