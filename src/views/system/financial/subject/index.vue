<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="科目名称" prop="subjectName">
        <el-input
          v-model="queryParams.subjectName"
          placeholder="请输入科目名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="el-icon-sort"
          size="mini"
          @click="toggleExpandAll"
        >展开/折叠</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table
      v-if="refreshTable"
      v-loading="loading"
      :data="subjectList"
      row-key="id"
      :default-expand-all="isExpandAll"
      :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
    >
      <el-table-column label="序号" align="center" type="index" width="60" />
      <el-table-column prop="subjectName" label="科目名称" width="260">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.subjectName }}</a>
        </template>
      </el-table-column>
      <el-table-column label="科目描述" align="center" prop="subjectDesc" />
      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="200">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
<!--      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">-->
<!--        <template slot-scope="scope">-->
<!--          <el-button-->
<!--            size="mini"-->
<!--            type="text"-->
<!--            icon="el-icon-edit"-->
<!--            @click="handleUpdate(scope.row)"-->

<!--          >修改</el-button>-->
<!--          <el-button-->
<!--            size="mini"-->
<!--            type="text"-->
<!--            icon="el-icon-delete"-->
<!--            @click="handleDelete(scope.row)"-->

<!--          >删除</el-button>-->
<!--        </template>-->
<!--      </el-table-column>-->
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改财务科目管理对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-row>
        <el-col :span="24">
          <el-button v-if= "addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm">生成科目</el-button>
          <el-button v-if="updateFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="上级财务科目" prop="parentId"  label-width="120px">
          <treeselect v-model="form.parentId" :options="financialOptions" :normalizer="normalizer" placeholder="选择上级财务科目"  />
        </el-form-item>
        <el-form-item label="科目名称" prop="subjectName"  label-width="120px">
          <el-input v-model="form.subjectName" placeholder="请输入科目名称" />
        </el-form-item>
        <el-form-item label="科目描述" prop="subjectDesc"  label-width="120px">
          <el-input v-model="form.subjectDesc" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="备注" prop="remark"  label-width="120px">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="是否可用">
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="dict in dict.type.sys_normal_disable"
              :key="dict.value"
              :label="dict.value"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
<!--      <div slot="footer" class="dialog-footer">-->
<!--        <el-button type="primary" @click="submitForm">确 定</el-button>-->
<!--        <el-button @click="cancel">取 消</el-button>-->
<!--      </div>-->
    </el-dialog>
  </div>
</template>

<script>
import { listSubject,listSubject2, getSubject, delSubject, addSubject, updateSubject,handleTreeListFinancial } from "@/api/system/financial/subject";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
export default {
  name: "Subject",
  dicts: ['sys_normal_disable'],
  components: { Treeselect },
  data() {
    return {
      currentDataId:null,
      addFlag:false,
      updateFlag: false,
      deleteFlag:false,
      // 是否展开，默认全部展开
      isExpandAll: false,
      // 重新渲染表格状态
      refreshTable: true,
      // 财务科目选项树选项
      financialOptions: [],
      //科目名称列表
      subjectNameList:[],
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 财务科目管理表格数据
      subjectList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        subjectName: null,
        status: undefined
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        parentId: [
          { required: true, message: '请选择上级科目', trigger: 'change' }
        ],
        subjectName: [
          { required: true, message: '请输入科目名称', trigger: 'blur' },
          { min: 1, max: 50, message: '长度在50个字符以内', trigger: 'blur' }
        ]
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 展开/折叠操作 */
    toggleExpandAll() {
      this.refreshTable = false;
      this.isExpandAll = !this.isExpandAll;
      this.$nextTick(() => {
        this.refreshTable = true;
      });
    },
    /** 转换仓库数据结构 */
    normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.subjectName,
        children: node.children
      };
    },

    /** 查询菜单下拉树结构 */
    getTreeselect() {
      handleTreeListFinancial().then(response => {
        this.financialOptions = [];
        let arr=[];
        let financialSubject = { id: 0, parentId: null, subjectName: 'ROOT', children: [] };
        // for(let i=0; i<response.data.length;i++){
        //   if(response.data[i].parentId==0){
        //     arr.push(response.data[i])
        //   }
        // }
        let fsTree = this.handleTree(response.data, "id");
        financialSubject.children = fsTree;
        this.financialOptions.push(financialSubject);
      });
    },
    /** 查询财务科目管理列表 */
    getList() {
      this.loading = false;
      listSubject(this.queryParams).then(response => {
        this.subjectList = this.handleTree(response.rows, "id");
        if (response.rows != null){
          for (let i = 0; i <response.rows.length ; i++) {
            this.subjectNameList.push(response.rows[i].subjectName);
          }
        }

        this.loading = false;
      });
    },

    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.financialOptions=[];
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        parentId: null,
        idPath: null,
        subjectName: null,
        subjectDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    // /** 新增按钮操作 */
    // handleAdd() {
    //   this.reset();
    //   this.open = true;
    //   this.getTreeselect();
    //   this.title = "添加财务科目管理";
    // },
    /** 新增按钮操作 */
    handleAdd(row) {
      this.reset();
      this.addFlag=true;
      this.updateFlag=false;
      this.deleteFlag=false;

      if (row != undefined) {
        this.form.parentId = row.id;
      }
      this.open = true;
      this.title = "添加财务科目管理";
      listSubject().then(response => {
        this.financialOptions = this.handleTree(response.rows, "id");
        this.getTreeselect();
      });
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.addFlag=false;
      this.updateFlag=true;
      this.deleteFlag=true;
      this.getTreeselect();
      const id = row.id || this.ids
      this.currentDataId = id;
      getSubject(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改财务科目管理";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateSubject(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            if (this.subjectNameList!=null){
              for (let i = 0; i < this.subjectNameList.length; i++) {
                if (this.form.subjectName == this.subjectNameList[i]){
                  this.$modal.msgError("操作失败！该科目名称重复");
                  return ;
                }
              }
            }
            addSubject(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete() {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除？').then(function() {
        return delSubject(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.open=false;
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('ccgoy/subject/export', {
        ...this.queryParams
      }, `subject_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
