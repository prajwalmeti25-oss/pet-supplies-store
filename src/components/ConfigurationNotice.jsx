function ConfigurationNotice({ children }) {
  return (
    <div className="configuration-notice" role="status">
      <strong>Supabase setup needed</strong>
      <p>{children}</p>
      <p>
        Copy <code>.env.example</code> to <code>.env</code>, add your Supabase
        project URL and public anon key, then restart the Vite server.
      </p>
    </div>
  );
}

export default ConfigurationNotice;
