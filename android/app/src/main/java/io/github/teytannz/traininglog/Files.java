package io.github.teytannz.traininglog;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Java's own way to copy a stream is only on Android 13 and later. Older phones would close the app. */
final class Files {

    private Files() {}

    static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] some = new byte[65536];
        for (int n; (n = in.read(some)) > 0; ) out.write(some, 0, n);
    }
}
