import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { TaskService } from '../../../MyServices/task-service';
import { TaskForm } from '../task-form/task-form';
import { Task } from '../../../MyClasses/task';

@Component({
  selector: 'app-maincrud',
  standalone: true,
  imports: [CommonModule, TaskForm],
  templateUrl: './maincrud.html',
  styleUrl: './maincrud.css',
})
export class Maincrud implements OnInit {
  private taskService = inject(TaskService);

  tasks$ = this.taskService.tasks$;

  selectedTask: Task | null = null;

  hours = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];

  days = [
    'Poniedzialek',
    'Wtorek',
    'Sroda',
    'Czwartek',
    'Piatek',
    'Sobota',
    'Niedziela',
  ];

  calendarStart = 9 * 60;
  calendarEnd = 15 * 60;

  ngOnInit() {
    this.taskService.loadTasks();
  }

  toMinutes(time: string): number {
    if (!time) return 0;

    const [hours, minutes] = time.split(':').map(Number);

    return hours * 60 + minutes;
  }

  getTasksForDay(tasks: Task[], dayIndex: number): Task[] {
    return tasks.filter(task =>
      Number(task.day) === dayIndex &&
      !!task.start &&
      !!task.end
    );
  }

  getTaskStyle(task: Task) {
    if (!task.start || !task.end) {
      return {
        display: 'none',
      };
    }

    const start = this.toMinutes(task.start);
    const end = this.toMinutes(task.end);

    const totalMinutes = this.calendarEnd - this.calendarStart;

    const top = ((start - this.calendarStart) / totalMinutes) * 100;
    const height = ((end - start) / totalMinutes) * 100;

    return {
      top: `${top}%`,
      height: `${height}%`,
      minHeight: '32px',
    };
  }

  update(task: Task) {
    this.selectedTask = task;
  }

async delete(id: string | number) {
  await this.taskService.deleteTask(String(id));
  await this.taskService.loadTasks();
}

  onSaved() {
    this.selectedTask = null;
    this.taskService.loadTasks();
  }
}