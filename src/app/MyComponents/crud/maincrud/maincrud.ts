import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Subscription } from 'rxjs';

import { TaskService } from '../../../MyServices/task-service';
import { WeatherService } from '../../../MyServices/weather-service';
import { TaskForm } from '../task-form/task-form';
import { Task } from '../../../MyClasses/task';

interface WeatherInfo {
  cityName: string;
  temperature: number;
  icon: string;
  text: string;
}

@Component({
  selector: 'app-maincrud',
  standalone: true,
  imports: [CommonModule, TaskForm],
  templateUrl: './maincrud.html',
  styleUrl: './maincrud.css',
})
export class Maincrud implements OnInit, OnDestroy {
  private taskService = inject(TaskService);
  private weatherService = inject(WeatherService);

  private subscription = new Subscription();

  tasks$ = this.taskService.tasks$;

  selectedTask: Task | null = null;

  weatherByCity: Record<string, WeatherInfo> = {};
  loadingWeatherByCity: Record<string, boolean> = {};
  weatherErrorByCity: Record<string, boolean> = {};

  hours = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

  days = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  calendarStart = 9 * 60;
  calendarEnd = 20 * 60;

  ngOnInit() {
    this.subscription.add(
      this.tasks$.subscribe((tasks: Task[]) => {
        this.loadWeatherForTasks(tasks);
      })
    );

    this.taskService.loadTasks();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  loadWeatherForTasks(tasks: Task[]) {
    tasks.forEach((task) => {
      this.loadWeatherForCity(task.city);
    });
  }

  loadWeatherForCity(city: string | null | undefined) {
    if (!city) return;

    const cityKey = city.trim();

    if (!cityKey) return;
    if (this.weatherByCity[cityKey]) return;
    if (this.loadingWeatherByCity[cityKey]) return;

    this.loadingWeatherByCity[cityKey] = true;
    this.weatherErrorByCity[cityKey] = false;

    const url = `https://api.weatherapi.com/v1/current.json?key=6fed8bb1bfd24dc090a115944231504&q=${encodeURIComponent(cityKey)}&aqi=no`;

    this.weatherService.getJSON(url).subscribe({
      next: (data: any) => {
        this.weatherByCity[cityKey] = {
          cityName: data.location.name,
          temperature: data.current.temp_c,
          icon: data.current.condition.icon,
          text: data.current.condition.text,
        };

        this.loadingWeatherByCity[cityKey] = false;
      },
      error: (err) => {
        console.log('Weather error:', cityKey, err);
        this.loadingWeatherByCity[cityKey] = false;
        this.weatherErrorByCity[cityKey] = true;
      },
    });
  }

  getWeatherForCity(city: string | null | undefined): WeatherInfo | null {
    if (!city) return null;

    const cityKey = city.trim();

    return this.weatherByCity[cityKey] ?? null;
  }

  isWeatherLoading(city: string | null | undefined): boolean {
    if (!city) return false;

    const cityKey = city.trim();

    return this.loadingWeatherByCity[cityKey] ?? false;
  }

  getWeatherIconUrl(icon: string): string {
    if (!icon) return '';

    if (icon.startsWith('//')) {
      return 'https:' + icon;
    }

    return icon;
  }

  toMinutes(time: string): number {
    if (!time) return 0;

    const [hours, minutes] = time.split(':').map(Number);

    return hours * 60 + minutes;
  }

  getTasksForDay(tasks: Task[], dayIndex: number): Task[] {
    return tasks.filter((task) =>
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
      minHeight: '100px',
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