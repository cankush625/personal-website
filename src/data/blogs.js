// "written" articles appear in Paper Shelf's "Written by me" row in this order (after any papers)
let blogs = {
  read: [
    {
      name: "Count-Min Sketch: The Art and Science of Estimating Stuff",
      description: "Talks about probabilistic data structure Count-Min Sketch",
      authors: "Itamar Haber, Redis Labs",
      image:
        "https://drive.google.com/thumbnail?id=1lDOovLzclzObn6H_8XpBQuruw7FjzWTT&sz=w900-h900",
      link: "https://redis.com/blog/count-min-sketch-the-art-and-science-of-estimating-stuff",
      readDate: "Mar 11, 2024"
    },
    {
      name: "Himeji: A scalable Centralized System for Authorization at Airbnb",
      description:
        "Talks about building scalable and centralized authorization system",
      authors: "Alan Yao, Dipak Pawar & others",
      image:
        "https://drive.google.com/thumbnail?id=1DEH3AoCiOG2r3g-38MUoXeWPNEYIndRk&sz=w900-h900",
      link: "https://medium.com/airbnb-engineering/himeji-a-scalable-centralized-system-for-authorization-at-airbnb-341664924574",
      readDate: "Mar 21, 2024"
    },
    {
      name: "AuthZ: Carta's highly scalable permissions system",
      description:
        "Talks about how carta built an authorization system based on Google Zanzibar",
      authors: "Aaron Tainter",
      image:
        "https://drive.google.com/thumbnail?id=163gJ1EHJMjLDEIYqCe4p8cWiT7FkmT7H&sz=w900-h900",
      link: "https://medium.com/building-carta/authz-cartas-highly-scalable-permissions-system-782a7f2c840f",
      readDate: "Apr 05, 2024"
    },
    {
      name: "How Discord Stores Billions of Messages",
      description:
        "Talks about how discord stores billions of message in database, why they choose Cassandra as a database, etc",
      authors: "Stanislav Vishnevskiy",
      image:
        "https://drive.google.com/thumbnail?id=1VR-tyjviIKKdtMgnLsgO1XRyHSoqKDw0&sz=w900-h900",
      link: "https://discord.com/blog/how-discord-stores-billions-of-messages",
      readDate: "Jun 29, 2025"
    },
  ],
  written: [
    {
      name: "Persisting the traces collected using Jaeger with the help of Elastic Search",
      description: "Storing Jaeger traces in Elasticsearch so they survive restarts",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:800/1*YifVl4GYDrq9z5VldxRSLg.png",
      link: "https://ankush-chavan.medium.com/persisting-the-traces-collected-using-jaeger-with-the-help-of-elastic-search-c7d67857a86e",
      writtenDate: "May 27, 2024"
    },
    {
      name: "Introduction to Observability and Distributed Tracing using Jaeger",
      description: "Observability and Distributed Tracing Using Jaeger",
      authors: "Ankush Chavan",
      image:
        "https://drive.google.com/thumbnail?id=1u1ZZMs_PfgnaB8TktvZNQ6rl9nyyZgKT&sz=w900-h900",
      link: "https://ankush-chavan.medium.com/introduction-to-observability-and-setting-up-distributed-tracing-using-jaeger-1c4a05a9e343",
      writtenDate: "Jun 25, 2023"
    },
    {
      name: "Creating Complete Infrastructure to Launch Website Using Terraform and AWS",
      description: "Provisioning infra on AWS using Terraform",
      authors: "Ankush Chavan",
      image:
        "https://drive.google.com/thumbnail?id=1MdMEAuaQtvZTRb1uXSIRTxD6SZA1pviV&sz=w900-h900",
      link: "https://ankush-chavan.medium.com/creating-complete-infrastructure-to-launch-website-using-terraform-and-aws-1be917b75be9",
      writtenDate: "Jun 11, 2020"
    },
    {
      name: "Integrating Ansible and Jenkins with Terraform to Automate Infra Provisioning",
      description:
        "Provisioning infra on AWS using Terraform with the help of Ansible and Jenkins",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:1077/1*3ewRImzpkYHMHL-tzQunvA.png",
      link: "https://ankush-chavan.medium.com/integrating-ansible-with-terraform-to-make-a-powerful-infrastructure-50795c36f78b",
      writtenDate: "Jun 15, 2020"
    },
    {
      name: "How JavaScript Works?",
      description: "Execution context, memory creation and the call stack, explained",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:800/1*j1lCyU0x-SIIDTtOpLNNSQ.jpeg",
      link: "https://ankush-chavan.medium.com/how-javascript-works-55312cfb79d9",
      writtenDate: "Nov 05, 2021"
    },
    {
      name: "Understanding Aggregation In MongoDB: Aggregation Pipeline and MapReduce",
      description: "Summarising raw data with MongoDB's aggregation pipeline and MapReduce",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:800/1*YbTpkQhcpnxGtKX2PFtUCg.png",
      link: "https://ankush-chavan.medium.com/understanding-aggregation-in-mongodb-aggregation-pipeline-and-mapreduce-d44a927f8913",
      writtenDate: "May 19, 2021"
    },
    {
      name: "Creating Flask Application With MongoDB Database",
      description: "Building a Python Flask app backed by MongoDB",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:800/1*b4xuEB3zsmvqiqRrF_TE0A.png",
      link: "https://ankush-chavan.medium.com/creating-flask-application-with-mongodb-database-77ec45b5b995",
      writtenDate: "May 14, 2021"
    },
    {
      name: "Creating Multi-Cloud Kubernetes Cluster on AWS, Azure, and GCP cloud",
      description: "One Kubernetes cluster spanning AWS, Azure and GCP",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:800/1*AftAkNxEixUQwVLHEtcpng.png",
      link: "https://ankush-chavan.medium.com/creating-multi-cloud-kubernetes-cluster-on-aws-azure-and-gcp-cloud-92d64633bdfc",
      writtenDate: "Apr 26, 2021"
    },
    {
      name: "Publish multiple roles using Ansible-Galaxy Collections",
      description: "Packaging several Ansible roles as one Ansible Galaxy collection",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:800/1*0R6Hqy3zia3uODfkluNNZQ.png",
      link: "https://medium.com/linuxworld-informatics-pvt-ltd/publish-multiple-roles-using-ansible-galaxy-collections-27c29a0e7a28",
      writtenDate: "Mar 31, 2021"
    },
    {
      name: "Create Your Own Rive Animations and Use Them In Flutter",
      description: "Designing interactive Rive animations for Flutter apps",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:800/1*jUYZ1D2VUwgNccHlXX3fTA.jpeg",
      link: "https://ankush-chavan.medium.com/create-your-own-rive-animations-and-use-them-in-flutter-d0c8f680806e",
      writtenDate: "Mar 31, 2021"
    },
    {
      name: "Develop Your Own Voice assistant using Flask and deploy using OpenShift",
      description: "A Flask voice assistant, deployed on OpenShift with a Jenkins pipeline",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:800/1*H00MDUNyuVhblVVaFurnxw.jpeg",
      link: "https://ankush-chavan.medium.com/develop-your-own-voice-assistant-using-flask-and-deploy-using-openshift-d124fc5788f",
      writtenDate: "Mar 27, 2021"
    },
    {
      name: "Deploying WordPress application on Custom Kubernetes Cluster",
      description: "Running WordPress and MySQL on a self-built Kubernetes cluster",
      authors: "Ankush Chavan",
      image: "https://miro.medium.com/v2/resize:fit:800/1*mTuS8YMw7ouv6huMmqnUhg.png",
      link: "https://ankush-chavan.medium.com/deploying-wordpress-application-on-custom-kubernetes-cluster-13c8db527611",
      writtenDate: "Mar 27, 2021"
    },
  ],
};

export default blogs;
