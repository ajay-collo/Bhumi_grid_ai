import time

class KioskPerformanceMonitor:
    def __init__(self):
        self.start_time = None

    def start_timer(self):
        self.start_time = time.time()

    def record_ttft(self) -> float:
        if not self.start_time:
            return 0.0
        ttft = (time.time() - self.start_time) * 1000  # in ms
        return round(ttft, 2)

metrics_monitor = KioskPerformanceMonitor()
