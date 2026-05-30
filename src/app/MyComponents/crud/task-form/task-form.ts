import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../../MyServices/task-service';
import { CommonModule } from '@angular/common';
import { start } from 'repl';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule,CommonModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
})
export class TaskForm {

  @Input() task: any = null
  @Output() saved = new EventEmitter<void>()
  @Output() cancel = new EventEmitter<void>()

  editingId: string | null = null;

  private fb = inject(FormBuilder)

  private taskService = inject(TaskService)

  form = this.fb.group({
    title: ['', Validators.required],
    country: [''],
    city: [''],
    cost: [''],
    date: [''],
    hour: [''],
    start: [''],
    end: [''],
    day: ['']
  })

  ngOnChanges() {
    if (this.task) {
      this.editingId = this.task.id;

      this.form.patchValue({
        title: this.task.title,
        country: this.task.country,
        city: this.task.city,
        cost: this.task.cost,
        date: this.task.date,
        hour: this.task.hour,
        start: this.task.start,
        end: this.task.end,
        day: this.task.day
      })
    }
  }

  async submit() {
    if (!this.form.valid) return

    const value = this.form.value;

    if (this.editingId) {
      await this.taskService.updateTask(this.editingId, value as any)
    }
    else {
      await this.taskService.addTask(value as any)
    }
    this.reset();
    this.saved.emit()
  }

  reset(){
    // this.form.reset({
    //   priority:'medium',
    //   status:'new'
    // });

    this.editingId=null
    this.cancel.emit()
  }

}
